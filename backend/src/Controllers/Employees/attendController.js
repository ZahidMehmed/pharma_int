const Attendance = require("../../ScheemaModals/Employees/attendanceModal");
const Employee = require("../../ScheemaModals/Administrations/userModal");
const mongoose = require("mongoose");
const TIME_ZONE = "Asia/Karachi";
const crypto = require("crypto");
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

    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const user = await Employee.findById(req.user._id).populate({
      path: "assignedRoles",
      select: "name slug",
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    const roleSlugs = (user.assignedRoles || []).map((role) =>
      role.slug?.toLowerCase(),
    );

    const isAdmin = roleSlugs.some((slug) =>
      ["super-admin", "super_admin", "superadmin", "owner"].includes(slug),
    );

    const selectedDate = date || getDateKey();
    const now = new Date();

    const employeeFilter = { status: "active" };

    if (!isAdmin) {
      employeeFilter._id = user._id;
    }

    if (search.trim() && isAdmin) {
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
      dateKey: selectedDate,
      employee: { $in: employees.map((emp) => emp._id) },
    };

    if (limit !== "all") {
      Object.assign(attendanceFilter, req.dateQuery || {});
    }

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
      const start = (Number(page) - 1) * Number(limit);
      data = data.slice(start, start + Number(limit));
    }

    const totalPages =
      limit === "all" ? 1 : Math.ceil(totalAttendances / Number(limit));

    return res.status(200).json({
      success: true,
      isAdmin,
      pagination: {
        totalAttendances,
        totalPages,
        currentPage: Number(page),
        limit,
        hasNextPage: limit === "all" ? false : Number(page) < totalPages,
        hasPrevPage: limit === "all" ? false : Number(page) > 1,
      },
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Get Attendances Error:", error);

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

const scanEmployeeQR = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token || typeof token !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please scan a valid employee QR code.",
      });
    }

    const employee = await Employee.findOne({
      qrToken: token,
      qrEnabled: true,
      status: "active",
    }).populate("shift");

    if (!employee) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid or disabled QR code. Please contact the administrator.",
      });
    }

    if (!employee.shift) {
      return res.status(400).json({
        success: false,
        message: "No shift is assigned to this employee.",
      });
    }

    const now = new Date();
    const today = getDateKey(now);

    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);

    const yesterday = getDateKey(yesterdayDate);

    const employeeInfo = {
      name: employee.name,
      employeeId: employee.employeeId,
      designation: employee.designation,
      profileImage: employee.profileImage,
    };

    let attendance = await Attendance.findOne({
      employee: employee._id,
      dateKey: { $in: [today, yesterday] },
      checkIn: { $ne: null },
      checkOut: null,
      status: { $nin: ["leave", "holiday", "off-day", "absent"] },
    }).sort({ dateKey: -1 });

    // CHECK-OUT
    if (attendance) {
      const minimumCheckOutTime = new Date(
        attendance.checkIn.getTime() + 2 * 60 * 1000,
      );

      if (now < minimumCheckOutTime) {
        const remainingSeconds = Math.ceil((minimumCheckOutTime - now) / 1000);

        const remainingMinutes = Math.floor(remainingSeconds / 60);
        const seconds = remainingSeconds % 60;

        const waitTime =
          remainingMinutes > 0
            ? `${remainingMinutes} minute(s) and ${seconds} second(s)`
            : `${seconds} second(s)`;

        return res.status(429).json({
          success: false,
          action: "already_checked_in",
          remainingSeconds,
          message: `You have already checked in successfully. Please wait ${waitTime} before scanning your QR code for check-out.`,
        });
      }

      const updatedAttendance = await Attendance.findOneAndUpdate(
        {
          _id: attendance._id,
          checkOut: null,
        },
        {
          $set: {
            checkOut: now,
          },
        },
        {
          new: true,
        },
      );

      if (!updatedAttendance) {
        return res.status(409).json({
          success: false,
          action: "already_checked_out",
          message: "Your attendance check-out has already been completed.",
        });
      }

      const calculated = calculateAttendance(updatedAttendance);

      updatedAttendance.workingMinutes = calculated.workingMinutes;
      updatedAttendance.lateMinutes = calculated.lateMinutes;
      updatedAttendance.isLate = calculated.isLate;
      updatedAttendance.status = calculated.status;

      await updatedAttendance.save();

      return res.status(200).json({
        success: true,
        action: "checkout",
        message:
          "Check-out successful! Your attendance has been completed for today.",
        employee: employeeInfo,
        attendance: updatedAttendance,
      });
    }

    // CHECK-IN
    const existing = await Attendance.findOne({
      employee: employee._id,
      dateKey: today,
    });

    if (existing) {
      if (
        existing.checkIn ||
        existing.checkOut ||
        existing.manualStatus ||
        ["leave", "holiday", "off-day", "absent"].includes(existing.status) ||
        existing.source !== "system"
      ) {
        return res.status(409).json({
          success: false,
          action: "already_marked",
          message: "Your attendance has already been recorded for today.",
        });
      }

      attendance = await Attendance.findOneAndUpdate(
        {
          _id: existing._id,
          checkIn: null,
          checkOut: null,
          manualStatus: null,
          source: "system",
        },
        {
          $set: {
            checkIn: now,
            status: "pending",
            source: "qr",
            isManual: false,
            lateReason: "",
          },
        },
        {
          new: true,
        },
      );

      if (!attendance) {
        return res.status(409).json({
          success: false,
          action: "already_marked",
          message: "Your attendance has already been recorded for today.",
        });
      }
    } else {
      const { dutyStart, dutyEnd } = getDutyDates(today, employee.shift);

      attendance = await Attendance.create({
        employee: employee._id,
        dateKey: today,
        shift: employee.shift._id,
        shiftSnapshot: getShiftSnapshot(employee.shift, dutyStart, dutyEnd),
        dutyStart,
        dutyEnd,
        checkIn: now,
        status: "pending",
        source: "qr",
        isManual: false,
      });
    }

    const calculated = calculateAttendance(attendance);

    attendance.lateMinutes = calculated.lateMinutes;
    attendance.isLate = calculated.isLate;

    await attendance.save();

    return res.status(201).json({
      success: true,
      action: "checkin",
      message: "Check-in successful! Your attendance has been recorded.",
      employee: employeeInfo,
      attendance,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        action: "already_marked",
        message: "Your attendance has already been recorded for today.",
      });
    }

    return handleError(res, error);
  }
};

const updateAttendance = async (req, res) => {
  try {
    const user = await Employee.findById(req.user._id).populate(
      "assignedRoles",
      "name slug",
    );

    const roleSlugs =
      user?.assignedRoles?.map((role) => role.slug?.toLowerCase()) || [];

    const isAuthorized = roleSlugs.some((slug) =>
      ["super-admin", "super_admin", "superadmin", "owner"].includes(slug),
    );

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: "Only owner or super-admin can update attendance",
      });
    }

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

const getEmployeeAttendanceReport = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { page = 1, limit = 10, startDate, endDate } = req.query;

    const period =
      req.query.period || req.query.defaultPeriod || "last-30-days";

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findById(employeeId).select(
      "name username email profileImage designation status",
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const today = new Date();
    const formatDate = (date) => date.toISOString().split("T")[0];

    let fromDate = null;
    let toDate = formatDate(today);

    const currentDate = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    );

    switch (period) {
      case "today":
        fromDate = toDate;
        break;

      case "yesterday": {
        const yesterday = new Date(currentDate);
        yesterday.setUTCDate(yesterday.getUTCDate() - 1);
        fromDate = formatDate(yesterday);
        toDate = fromDate;
        break;
      }

      case "this-week": {
        const start = new Date(currentDate);
        const day = start.getUTCDay();
        start.setUTCDate(start.getUTCDate() - (day === 0 ? 6 : day - 1));
        fromDate = formatDate(start);
        break;
      }

      case "last-week": {
        const start = new Date(currentDate);
        const day = start.getUTCDay();
        start.setUTCDate(start.getUTCDate() - (day === 0 ? 6 : day - 1) - 7);
        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + 6);
        fromDate = formatDate(start);
        toDate = formatDate(end);
        break;
      }

      case "this-month":
        fromDate = formatDate(
          new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)),
        );
        break;

      case "last-month": {
        const start = new Date(
          Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1),
        );
        const end = new Date(
          Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 0),
        );
        fromDate = formatDate(start);
        toDate = formatDate(end);
        break;
      }

      case "last-7-days":
      case "last-15-days":
      case "last-30-days":
      case "last-60-days":
      case "last-90-days":
      case "last-6-months":
      case "last-1-year": {
        const days = {
          "last-7-days": 7,
          "last-15-days": 15,
          "last-30-days": 30,
          "last-60-days": 60,
          "last-90-days": 90,
          "last-6-months": 180,
          "last-1-year": 365,
        };

        const start = new Date(currentDate);
        start.setUTCDate(start.getUTCDate() - days[period] + 1);
        fromDate = formatDate(start);
        break;
      }

      case "custom":
        if (!startDate || !endDate) {
          return res.status(400).json({
            success: false,
            message: "Start date and end date are required",
          });
        }

        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(endDate) ||
          startDate > endDate
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid date range",
          });
        }

        fromDate = startDate;
        toDate = endDate;
        break;

      case "all":
        break;

      default:
        return res.status(400).json({
          success: false,
          message: "Invalid attendance period",
        });
    }

    const filter = {
      employee: employeeId,
    };

    if (fromDate || toDate) {
      filter.dateKey = {};

      if (fromDate) filter.dateKey.$gte = fromDate;
      if (toDate) filter.dateKey.$lte = toDate;
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageLimit = Math.max(1, Math.min(100, Number(limit) || 10));
    const skip = (pageNumber - 1) * pageLimit;

    const [attendances, totalRecords, statusStats] = await Promise.all([
      Attendance.find(filter)
        .populate("shift", "name startTime endTime")
        .populate("leave")
        .sort({ dateKey: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),

      Attendance.countDocuments(filter),

      Attendance.aggregate([
        { $match: filter },
        {
          $group: {
            _id: "$status",
            total: { $sum: 1 },
            workingMinutes: { $sum: "$workingMinutes" },
            lateDays: {
              $sum: { $cond: ["$isLate", 1, 0] },
            },
          },
        },
      ]),
    ]);

    const summary = {
      totalDays: totalRecords,
      present: 0,
      absent: 0,
      halfDay: 0,
      quarterDay: 0,
      leave: 0,
      holiday: 0,
      offDay: 0,
      pending: 0,
      lateDays: 0,
      totalWorkingMinutes: 0,
    };

    const statusKeys = {
      present: "present",
      absent: "absent",
      "half-day": "halfDay",
      "quarter-day": "quarterDay",
      leave: "leave",
      holiday: "holiday",
      "off-day": "offDay",
      pending: "pending",
    };

    statusStats.forEach((item) => {
      const key = statusKeys[item._id];

      if (key) summary[key] = item.total;

      summary.totalWorkingMinutes += item.workingMinutes || 0;
      summary.lateDays += item.lateDays || 0;
    });

    return res.status(200).json({
      success: true,
      message: "Employee attendance report fetched successfully",
      employee,
      period,
      dateRange: {
        startDate: fromDate,
        endDate: toDate,
      },
      summary,
      attendances,
      pagination: {
        totalRecords,
        currentPage: pageNumber,
        totalPages: Math.ceil(totalRecords / pageLimit),
        limit: pageLimit,
      },
    });
  } catch (error) {
    console.error("Employee Attendance Report Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employee attendance report",
      error: error.message,
    });
  }
};

module.exports = {
  getEmployeeAttendanceReport,
  getAllAttendances,
  getAttendanceById,
  // checkIn,
  // checkOut,
  scanEmployeeQR,
  updateAttendance,
};

const checkIn = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const requestedEmployeeId = req.body.employeeId || req.user._id;

    if (requestedEmployeeId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only check-in your own attendance.",
      });
    }

    const employee = await Employee.findOne({
      _id: req.user._id,
      status: "active",
    }).populate("shift");

    if (!employee) {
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
        message: "Attendance already marked for today",
      });
    }

    const { dutyStart, dutyEnd } = getDutyDates(dateKey, employee.shift);

    const attendance = await Attendance.create({
      employee: employee._id,
      dateKey,
      shift: employee.shift._id,
      shiftSnapshot: getShiftSnapshot(employee.shift, dutyStart, dutyEnd),
      dutyStart,
      dutyEnd,
      checkIn: now,
      lateReason: req.body.lateReason || "",
      notes: req.body.notes || "",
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
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Attendance already marked for today",
      });
    }

    return handleError(res, error);
  }
};

const checkOut = async (req, res) => {
  try {
    if (!req.user?._id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const requestedEmployeeId = req.body.employeeId || req.user._id;

    if (requestedEmployeeId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only check-out your own attendance.",
      });
    }

    const employee = await Employee.findOne({
      _id: req.user._id,
      status: "active",
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Active employee not found",
      });
    }

    const today = getDateKey();

    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);

    const yesterday = getDateKey(yesterdayDate);

    const attendance = await Attendance.findOne({
      employee: employee._id,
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
