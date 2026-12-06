const Attendance = require("../../ScheemaModals/Employees/attendanceModal");
const Employee = require("../../ScheemaModals/Administrations/userModal");

const TIME_ZONE = "Asia/Karachi";

const getDateKey = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const getDutyDates = (dateKey, shift) => {
  const dutyStart = new Date(`${dateKey}T${shift.startTime}:00+05:00`);
  const dutyEnd = new Date(`${dateKey}T${shift.endTime}:00+05:00`);

  if (shift.isOvernight || dutyEnd <= dutyStart) {
    dutyEnd.setTime(dutyEnd.getTime() + 86400000);
  }

  return { dutyStart, dutyEnd };
};

const getShiftSnapshot = (shift, dutyStart, dutyEnd) => ({
  name: shift.name,
  startTime: shift.startTime,
  endTime: shift.endTime,
  breakMinutes: shift.breakMinutes || 0,
  graceMinutes: shift.graceMinutes || 0,
  isOvernight: shift.isOvernight || false,
  requiredMinutes:
    Math.max(0, (dutyEnd - dutyStart) / 60000) - (shift.breakMinutes || 0),
  attendanceRules: shift.attendanceRules,
});

const calculateAttendance = (attendance) => {
  const { checkIn, checkOut, dutyStart, dutyEnd, shiftSnapshot, manualStatus } =
    attendance;

  if (!checkIn || !checkOut) {
    return {
      workingMinutes: 0,
      lateMinutes: checkIn
        ? Math.max(0, Math.floor((checkIn - dutyStart) / 60000))
        : 0,
      isLate: checkIn
        ? (checkIn - dutyStart) / 60000 > (shiftSnapshot?.graceMinutes || 0)
        : false,
      status: manualStatus || "pending",
    };
  }

  const grossMinutes = Math.max(0, Math.floor((checkOut - checkIn) / 60000));

  const workingMinutes = Math.max(
    0,
    grossMinutes - (shiftSnapshot?.breakMinutes || 0),
  );

  const requiredMinutes = Math.max(
    1,
    shiftSnapshot?.requiredMinutes || (dutyEnd - dutyStart) / 60000,
  );

  const percentage = (workingMinutes / requiredMinutes) * 100;

  const rules = shiftSnapshot?.attendanceRules || {
    fullDay: 90,
    halfDay: 75,
    quarterDay: 50,
  };

  let automaticStatus = "absent";

  if (percentage >= rules.fullDay) {
    automaticStatus = "present";
  } else if (percentage >= rules.halfDay) {
    automaticStatus = "half-day";
  } else if (percentage >= rules.quarterDay) {
    automaticStatus = "quarter-day";
  }

  const lateMinutes = Math.max(0, Math.floor((checkIn - dutyStart) / 60000));

  return {
    workingMinutes,
    lateMinutes,
    isLate: lateMinutes > (shiftSnapshot?.graceMinutes || 0),
    status: manualStatus || automaticStatus,
  };
};

const handleError = (res, error) => {
  return res.status(error.code === 11000 ? 409 : 500).json({
    success: false,
    message:
      error.code === 11000
        ? "Attendance already exists for this employee and date"
        : error.message || "Something went wrong",
  });
};

const getAllAttendances = async (req, res) => {
  try {
    const { search = "", status = "all", date } = req.query;
    const { page = 1, limit = 10 } = req.pagination || {};

    const filter = {
      ...(limit === "all" ? {} : req.dateQuery || {}),
    };

    const employeeFilter = { status: "active" };

    if (search.trim()) {
      const regex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );

      employeeFilter.$or = [
        { name: regex },
        { employeeId: regex },
        { designation: regex },
        { phone: regex },
        { email: regex },
      ];
    }

    const employees = await Employee.find(employeeFilter)
      .populate(
        "shift",
        "name startTime endTime isOvernight breakMinutes graceMinutes attendanceRules",
      )
      .sort({ createdAt: -1, _id: -1 })
      .lean();

    const selectedDate = date || getDateKey();
    const now = new Date();

    for (const employee of employees) {
      if (!employee.shift) continue;

      const { dutyStart, dutyEnd } = getDutyDates(selectedDate, employee.shift);

      if (now <= dutyEnd) continue;

      await Attendance.findOneAndUpdate(
        {
          employee: employee._id,
          dateKey: selectedDate,
          checkIn: null,
          checkOut: null,
          manualStatus: null,
          status: { $nin: ["leave", "holiday", "off-day"] },
        },
        {
          $set: {
            status: "absent",
            source: "system",
            isManual: false,
            workingMinutes: 0,
          },
          $setOnInsert: {
            employee: employee._id,
            dateKey: selectedDate,
            shift: employee.shift._id,
            shiftSnapshot: getShiftSnapshot(employee.shift, dutyStart, dutyEnd),
            dutyStart,
            dutyEnd,
          },
        },
        { upsert: true, new: true, runValidators: true },
      );
    }

    const attendanceFilter = {
      ...filter,
      dateKey: selectedDate,
      employee: { $in: employees.map((emp) => emp._id) },
    };

    const records = await Attendance.find(attendanceFilter)
      .populate("shift", "name startTime endTime")
      .lean();

    const attendanceMap = new Map(
      records.map((record) => [String(record.employee), record]),
    );

    let data = employees.map((emp) => {
      const attendance = attendanceMap.get(String(emp._id));

      return {
        ...(attendance || {}),
        employee: emp,
        dateKey: selectedDate,
        shift: attendance?.shift || emp.shift || null,
        status: attendance?.status || "not-marked",
        checkIn: attendance?.checkIn || null,
        checkOut: attendance?.checkOut || null,
        workingMinutes: attendance?.workingMinutes || 0,
        lateMinutes: attendance?.lateMinutes || 0,
        isLate: attendance?.isLate || false,
      };
    });

    const allowedStatuses = [
      "all",
      "not-marked",
      "present",
      "half-day",
      "quarter-day",
      "absent",
      "leave",
      "pending",
      "holiday",
      "off-day",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    if (status !== "all") {
      data = data.filter((item) => item.status === status);
    }

    const totalAttendances = data.length;

    if (limit !== "all") {
      const start = (page - 1) * limit;
      data = data.slice(start, start + Number(limit));
    }

    const totalPages =
      limit === "all" ? 1 : Math.ceil(totalAttendances / limit);

    return res.status(200).json({
      success: true,
      pagination: {
        totalAttendances,
        totalPages,
        currentPage: Number(page),
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      count: data.length,
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate("employee", "employeeId name profileImage designation phone")
      .populate("shift")
      .populate("leave");

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    return res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const checkIn = async (req, res) => {
  try {
    const { employeeId, lateReason, notes } = req.body;

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: "Employee ID is required",
      });
    }

    const employee = await Employee.findById(employeeId).populate("shift");

    if (!employee || employee.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Active employee not found",
      });
    }

    if (!employee.shift) {
      return res.status(400).json({
        success: false,
        message: "No shift assigned to this employee",
      });
    }

    const now = new Date();
    const dateKey = getDateKey(now);

    const existing = await Attendance.findOne({
      employee: employee._id,
      dateKey,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Attendance already marked for this employee today",
      });
    }

    const { dutyStart, dutyEnd } = getDutyDates(dateKey, employee.shift);
    const shiftSnapshot = getShiftSnapshot(employee.shift, dutyStart, dutyEnd);

    const attendance = await Attendance.create({
      employee: employee._id,
      dateKey,
      shift: employee.shift._id,
      shiftSnapshot,
      dutyStart,
      dutyEnd,
      checkIn: now,
      lateReason: lateReason || "",
      notes: notes || "",
      status: "pending",
      source: "employee",
      isManual: false,
    });

    const calculated = calculateAttendance(attendance);

    attendance.lateMinutes = calculated.lateMinutes;
    attendance.isLate = calculated.isLate;

    await attendance.save();

    return res.status(201).json({
      success: true,
      message: "Check-in marked successfully",
      attendance,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const checkOut = async (req, res) => {
  try {
    const { employeeId } = req.body;

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: "Employee ID is required",
      });
    }

    const today = getDateKey();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = getDateKey(yesterdayDate);

    const attendance = await Attendance.findOne({
      employee: employeeId,
      dateKey: { $in: [today, yesterday] },
      checkIn: { $ne: null },
      checkOut: null,
    }).sort({ dateKey: -1 });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Pending check-in record not found",
      });
    }

    const now = new Date();

    if (now <= attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message: "Check-out time must be after check-in time",
      });
    }

    attendance.checkOut = now;

    const calculated = calculateAttendance(attendance);

    attendance.workingMinutes = calculated.workingMinutes;
    attendance.lateMinutes = calculated.lateMinutes;
    attendance.isLate = calculated.isLate;
    attendance.status = calculated.status;

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: "Check-out marked successfully",
      attendance,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    const { checkIn, checkOut, status, lateReason, notes, manualReason } =
      req.body;

    if (checkIn !== undefined) {
      attendance.checkIn = checkIn ? new Date(checkIn) : null;
    }

    if (checkOut !== undefined) {
      attendance.checkOut = checkOut ? new Date(checkOut) : null;
    }

    if (
      attendance.checkIn &&
      attendance.checkOut &&
      attendance.checkOut <= attendance.checkIn
    ) {
      return res.status(400).json({
        success: false,
        message: "Check-out must be after check-in",
      });
    }

    if (status !== undefined) {
      const allowedStatuses = [
        "pending",
        "present",
        "half-day",
        "quarter-day",
        "absent",
        "leave",
        "holiday",
        "off-day",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid attendance status",
        });
      }

      attendance.status = status;
      attendance.manualStatus = status;

      if (status === "leave") {
        attendance.checkIn = null;
        attendance.checkOut = null;
        attendance.leave = null;
      } else {
        attendance.leave = null;
      }
    }

    if (lateReason !== undefined) attendance.lateReason = lateReason;
    if (notes !== undefined) attendance.notes = notes;
    if (manualReason !== undefined) attendance.manualReason = manualReason;

    attendance.source = "admin";
    attendance.isManual = true;

    const calculated = calculateAttendance(attendance);

    attendance.workingMinutes = calculated.workingMinutes;
    attendance.lateMinutes = calculated.lateMinutes;
    attendance.isLate = calculated.isLate;

    if (status === undefined) {
      attendance.status = attendance.manualStatus || calculated.status;
    }

    await attendance.save();

    return res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      attendance,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
module.exports = {
  getAllAttendances,
  getAttendanceById,
  checkIn,
  checkOut,
  updateAttendance,
};
