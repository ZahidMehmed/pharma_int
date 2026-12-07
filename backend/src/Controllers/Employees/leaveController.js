const mongoose = require("mongoose");
const Leave = require("../../ScheemaModals/Employees/leaveModal");
const LeaveType = require("../../ScheemaModals/Employees/leavetypeModal");
const Employee = require("../../ScheemaModals/Administrations/userModal");
const Attendance = require("../../ScheemaModals/Employees/attendanceModal");
const Role = require("../../ScheemaModals/Administrations/roleModal");
const DURATIONS = {
  "full-day": 1,
  "half-day": 0.5,
  "quarter-day": 0.25,
};

const parseDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
};

const getLeaveDates = (startDate, endDate) => {
  const start = parseDate(String(startDate).slice(0, 10));
  const end = parseDate(String(endDate).slice(0, 10));

  if (!start || !end || end < start) return [];

  const dates = [];

  for (
    let date = new Date(start);
    date <= end;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    dates.push(date.toISOString().slice(0, 10));
  }

  return dates;
};

const getDutyDates = (dateKey, shift) => {
  const dutyStart = new Date(`${dateKey}T${shift.startTime}:00+05:00`);
  const dutyEnd = new Date(`${dateKey}T${shift.endTime}:00+05:00`);

  if (shift.isOvernight || dutyEnd <= dutyStart) {
    dutyEnd.setDate(dutyEnd.getDate() + 1);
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

const calculateLeaveDays = (startDate, endDate, startDuration, endDuration) => {
  const start = parseDate(startDate);
  const end = parseDate(endDate);

  if (!start || !end || end < start) return null;

  const days = Math.round((end - start) / 86400000) + 1;

  if (days === 1) {
    return DURATIONS[startDuration];
  }

  return (
    DURATIONS[startDuration] + DURATIONS[endDuration] + Math.max(0, days - 2)
  );
};

const calculateDaysInYear = (leave, year) => {
  const start = parseDate(leave.startDate);
  const end = parseDate(leave.endDate);

  if (!start || !end) return 0;

  let total = 0;

  for (
    let date = new Date(start);
    date <= end;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    if (date.getUTCFullYear() !== year) continue;

    const dateKey = date.toISOString().slice(0, 10);
    const firstDate = leave.startDate;
    const lastDate = leave.endDate;

    if (firstDate === lastDate) {
      total += DURATIONS[leave.startDuration || leave.duration || "full-day"];
    } else if (dateKey === firstDate) {
      total += DURATIONS[leave.startDuration || "full-day"];
    } else if (dateKey === lastDate) {
      total += DURATIONS[leave.endDuration || "full-day"];
    } else {
      total += 1;
    }
  }

  return total;
};

const handleError = (res, error) => {
  console.error("Leave Error:", error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Leave record already exists",
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: error.message || "Something went wrong",
  });
};

const checkOverlap = async ({ employee, startDate, endDate, excludeId }) => {
  const query = {
    employee,
    status: { $in: ["pending", "approved"] },
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Leave.findOne(query);
};

const getAllLeaves = async (req, res) => {
  try {
    const {
      search = "",
      status = "all",
      employee,
      leaveType,
      startDate,
      endDate,
    } = req.query;

    const { page, limit } = req.pagination;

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
      ["super-admin", "owner"].includes(slug),
    );

    const filter = {
      ...(limit === "all" ? {} : req.dateQuery || {}),
    };

    if (!isAdmin) {
      filter.employee = user._id;
    } else if (employee) {
      if (!mongoose.isValidObjectId(employee)) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee ID",
        });
      }

      filter.employee = employee;
    }

    if (status !== "all") {
      if (!["pending", "approved", "rejected", "cancelled"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid leave status",
        });
      }

      filter.status = status;
    }

    if (leaveType) {
      if (!mongoose.isValidObjectId(leaveType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid leave type ID",
        });
      }

      filter.leaveType = leaveType;
    }

    if (startDate || endDate) {
      const filterStart = startDate || endDate;
      const filterEnd = endDate || startDate;

      if (!parseDate(filterStart) || !parseDate(filterEnd)) {
        return res.status(400).json({
          success: false,
          message: "Invalid date filter. Use YYYY-MM-DD",
        });
      }

      filter.startDate = { $lte: filterEnd };
      filter.endDate = { $gte: filterStart };
    }

    if (search.trim() && isAdmin) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );

      const matchingEmployees = await Employee.find({
        $or: [
          { name: searchRegex },
          { employeeId: searchRegex },
          { designation: searchRegex },
        ],
      }).select("_id");

      filter.employee = {
        $in: matchingEmployees
          .map((item) => item._id)
          .filter((id) =>
            employee ? id.toString() === employee.toString() : true,
          ),
      };
    }

    const query = Leave.find(filter)
      .populate("employee", "employeeId name profileImage designation")
      .populate("leaveType", "name isPaid annualLimit")
      .populate("approvedBy", "name")
      .sort({ startDate: -1, createdAt: -1, _id: -1 });

    if (limit !== "all") {
      query.skip((page - 1) * limit).limit(limit);
    }

    const [leaves, totalLeaves] = await Promise.all([
      query,
      Leave.countDocuments(filter),
    ]);

    const totalPages = limit === "all" ? 1 : Math.ceil(totalLeaves / limit);

    return res.status(200).json({
      success: true,
      isAdmin,
      pagination: {
        totalLeaves,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: limit === "all" ? false : page < totalPages,
        hasPrevPage: limit === "all" ? false : page > 1,
      },
      count: leaves.length,
      data: leaves,
    });
  } catch (error) {
    console.error("Get Leaves Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getLeaveById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    const leave = await Leave.findById(req.params.id)
      .populate("employee", "employeeId name profileImage designation")
      .populate("leaveType", "name isPaid annualLimit")
      .populate("approvedBy", "name");

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found",
      });
    }

    return res.status(200).json({
      success: true,
      leave,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createLeave = async (req, res) => {
  try {
    const {
      employee,
      leaveType,
      startDate,
      endDate,
      startDuration = "full-day",
      endDuration = "full-day",
      reason,
    } = req.body;

    if (!employee || !leaveType || !startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Employee, leave type, dates and reason are required",
      });
    }

    if (
      !mongoose.isValidObjectId(employee) ||
      !mongoose.isValidObjectId(leaveType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee or leave type",
      });
    }

    if (
      !Object.prototype.hasOwnProperty.call(DURATIONS, startDuration) ||
      !Object.prototype.hasOwnProperty.call(DURATIONS, endDuration)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave duration",
      });
    }

    const parsedStart = parseDate(startDate);
    const parsedEnd = parseDate(endDate);

    if (!parsedStart || !parsedEnd || parsedEnd < parsedStart) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave dates or date range",
      });
    }

    const totalLeaveDays = calculateLeaveDays(
      startDate,
      endDate,
      startDuration,
      endDuration,
    );

    if (!totalLeaveDays || totalLeaveDays <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave duration",
      });
    }

    const [employeeRecord, typeRecord] = await Promise.all([
      Employee.findById(employee),
      LeaveType.findById(leaveType),
    ]);

    if (!employeeRecord || employeeRecord.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Active employee not found",
      });
    }

    if (!typeRecord || typeRecord.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Active leave type not found",
      });
    }

    const overlapping = await checkOverlap({
      employee,
      startDate,
      endDate,
    });

    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: "Employee already has a leave application for these dates",
      });
    }

    const leave = await Leave.create({
      employee,
      leaveType,
      startDate,
      endDate,
      startDuration,
      endDuration,
      totalLeaveDays,
      reason: reason.trim(),
      status: "pending",
    });

    const populatedLeave = await Leave.findById(leave._id)
      .populate("employee", "employeeId name profileImage designation")
      .populate("leaveType", "name isPaid annualLimit");

    return res.status(201).json({
      success: true,
      message: "Leave application submitted successfully",
      leave: populatedLeave,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    const leave = await Leave.findById(id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found",
      });
    }

    if (leave.employee.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own leave applications",
      });
    }

    if (leave.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending leave applications can be updated",
      });
    }

    const {
      leaveType,
      startDate,
      endDate,
      startDuration,
      endDuration,
      reason,
    } = req.body;

    const nextStartDate = startDate ?? leave.startDate;
    const nextEndDate = endDate ?? leave.endDate;
    const nextStartDuration =
      startDuration ?? leave.startDuration ?? leave.duration ?? "full-day";
    const nextEndDuration =
      endDuration ?? leave.endDuration ?? leave.duration ?? "full-day";

    if (
      !Object.prototype.hasOwnProperty.call(DURATIONS, nextStartDuration) ||
      !Object.prototype.hasOwnProperty.call(DURATIONS, nextEndDuration)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave duration",
      });
    }

    const parsedStart = parseDate(nextStartDate);
    const parsedEnd = parseDate(nextEndDate);

    if (!parsedStart || !parsedEnd || parsedEnd < parsedStart) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave dates or date range",
      });
    }

    const totalLeaveDays = calculateLeaveDays(
      nextStartDate,
      nextEndDate,
      nextStartDuration,
      nextEndDuration,
    );

    if (!totalLeaveDays || totalLeaveDays <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave duration",
      });
    }

    const nextLeaveType = leaveType || leave.leaveType;

    if (leaveType) {
      if (!mongoose.isValidObjectId(leaveType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid leave type",
        });
      }

      const typeRecord = await LeaveType.findById(leaveType);

      if (!typeRecord || typeRecord.status !== "active") {
        return res.status(400).json({
          success: false,
          message: "Active leave type not found",
        });
      }
    }

    const overlapping = await checkOverlap({
      employee: leave.employee,
      startDate: nextStartDate,
      endDate: nextEndDate,
      excludeId: leave._id,
    });

    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: "Employee already has a leave application for these dates",
      });
    }

    if (
      reason !== undefined &&
      (typeof reason !== "string" || !reason.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Leave reason is required",
      });
    }

    leave.leaveType = nextLeaveType;
    leave.startDate = nextStartDate;
    leave.endDate = nextEndDate;
    leave.startDuration = nextStartDuration;
    leave.endDuration = nextEndDuration;
    leave.duration =
      nextStartDuration === nextEndDuration ? nextStartDuration : "full-day";
    leave.totalLeaveDays = totalLeaveDays;

    if (reason !== undefined) {
      leave.reason = reason.trim();
    }

    await leave.save();

    const updatedLeave = await Leave.findById(leave._id)
      .populate("employee", "employeeId name profileImage designation")
      .populate("leaveType", "name isPaid annualLimit")
      .populate("approvedBy", "name");

    return res.status(200).json({
      success: true,
      message: "Leave application updated successfully",
      leave: updatedLeave,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!["approved", "rejected", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved, rejected or cancelled",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid leave ID",
      });
    }

    if (status === "rejected" && !rejectionReason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason is required",
      });
    }

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        success: false,
        message: "Leave application not found",
      });
    }

    if (
      status === "cancelled" &&
      !["pending", "approved"].includes(leave.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "This leave application cannot be cancelled",
      });
    }

    if (status === "approved") {
      const typeRecord = await LeaveType.findById(leave.leaveType);

      if (!typeRecord || typeRecord.status !== "active") {
        return res.status(400).json({
          success: false,
          message: "Leave type is inactive or unavailable",
        });
      }

      const employee = await Employee.findById(leave.employee).populate(
        "shift",
      );

      if (!employee || !employee.shift) {
        return res.status(400).json({
          success: false,
          message: "Employee or assigned shift not found",
        });
      }

      if (
        typeRecord.annualLimit !== null &&
        typeRecord.annualLimit !== undefined
      ) {
        const startYear = Number(leave.startDate.slice(0, 4));
        const endYear = Number(leave.endDate.slice(0, 4));

        for (let year = startYear; year <= endYear; year++) {
          const approvedLeaves = await Leave.find({
            _id: { $ne: leave._id },
            employee: leave.employee,
            leaveType: leave.leaveType,
            status: "approved",
            startDate: { $lte: `${year}-12-31` },
            endDate: { $gte: `${year}-01-01` },
          });

          const usedDays = approvedLeaves.reduce(
            (total, item) => total + calculateDaysInYear(item, year),
            0,
          );

          const requestedDays = calculateDaysInYear(leave, year);

          if (usedDays + requestedDays > typeRecord.annualLimit) {
            return res.status(400).json({
              success: false,
              message: `Annual leave limit exceeded for ${year}. Remaining balance: ${Math.max(
                0,
                typeRecord.annualLimit - usedDays,
              )} days`,
            });
          }
        }
      }

      const shift = employee.shift;
      const dates = getLeaveDates(leave.startDate, leave.endDate);

      for (const dateKey of dates) {
        const { dutyStart, dutyEnd } = getDutyDates(dateKey, shift);
        const shiftSnapshot = getShiftSnapshot(shift, dutyStart, dutyEnd);

        await Attendance.findOneAndUpdate(
          {
            employee: employee._id,
            dateKey,
          },
          {
            $set: {
              status: "leave",
              manualStatus: "leave",
              leave: leave._id,
              source: "system",
              isManual: true,
              manualReason: "Approved leave",
            },
            $setOnInsert: {
              employee: employee._id,
              dateKey,
              shift: shift._id,
              shiftSnapshot,
              dutyStart,
              dutyEnd,
              checkIn: null,
              checkOut: null,
              workingMinutes: 0,
              lateMinutes: 0,
              isLate: false,
            },
          },
          { upsert: true, new: true, runValidators: true },
        );
      }

      leave.approvedBy = req.user?._id || null;
      leave.approvedAt = new Date();
      leave.rejectionReason = "";
    }

    if (status === "rejected") {
      leave.approvedBy = null;
      leave.approvedAt = null;
      leave.rejectionReason = rejectionReason.trim();
    }

    if (status === "cancelled") {
      leave.rejectionReason = "";
    }

    if (status === "rejected" || status === "cancelled") {
      await Attendance.updateMany(
        {
          employee: leave.employee,
          leave: leave._id,
        },
        {
          $set: {
            status: "pending",
            manualStatus: null,
            leave: null,
            source: "system",
            isManual: false,
            manualReason: "",
          },
        },
      );
    }

    leave.status = status;
    await leave.save();

    const updatedLeave = await Leave.findById(leave._id)
      .populate("employee", "employeeId name profileImage designation")
      .populate("leaveType", "name isPaid annualLimit")
      .populate("approvedBy", "name");

    return res.status(200).json({
      success: true,
      message: `Leave ${status} successfully`,
      leave: updatedLeave,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getAllLeaves,
  getLeaveById,
  createLeave,
  updateLeave,
  updateLeaveStatus,
};
