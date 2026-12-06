const Shift = require("../../ScheemaModals/Employees/shiftModal");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const handleError = (res, error) => {
  return res.status(error.code === 11000 ? 409 : 500).json({
    success: false,
    message:
      error.code === 11000
        ? "Shift name already exists"
        : error.message || "Something went wrong",
  });
};

const getAllShifts = async (req, res) => {
  try {
    const { page, limit } = req.pagination || {};

    const filter = {
      ...(limit === "all" ? {} : req.dateQuery || {}),
    };
    const { search, status } = req.query;

    if (status && status !== "all") {
      filter.status = status;
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: regex }];
    }

    const query = Shift.find(filter).sort({ createdAt: -1 });

    if (limit !== "all") {
      query.skip((page - 1) * limit).limit(limit);
    }

    const [shifts, total] = await Promise.all([
      query,
      Shift.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      shifts,
      pagination: {
        currentPage: page || 1,
        limit: limit || "all",
        total,
        totalPages: limit === "all" ? 1 : Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getShiftById = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);

    if (!shift) {
      return res.status(404).json({
        success: false,
        message: "Shift not found",
      });
    }

    return res.status(200).json({
      success: true,
      shift,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createShift = async (req, res) => {
  try {
    const {
      name,
      startTime,
      endTime,
      isOvernight,
      breakMinutes,
      graceMinutes,
      workingDays,
      attendanceRules,
      status,
    } = req.body;

    if (!name || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Name, start time and end time are required",
      });
    }

    const shift = await Shift.create({
      name: name.trim(),
      startTime,
      endTime,
      isOvernight,
      breakMinutes,
      graceMinutes,
      workingDays,
      attendanceRules,
      status,
    });

    return res.status(201).json({
      success: true,
      message: "Shift created successfully",
      shift,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateShift = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);

    if (!shift) {
      return res.status(404).json({
        success: false,
        message: "Shift not found",
      });
    }

    const allowedFields = [
      "name",
      "startTime",
      "endTime",
      "isOvernight",
      "breakMinutes",
      "graceMinutes",
      "workingDays",
      "attendanceRules",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        shift[field] =
          field === "name" && typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    });

    await shift.save();

    return res.status(200).json({
      success: true,
      message: "Shift updated successfully",
      shift,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteShift = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);

    if (!shift) {
      return res.status(404).json({
        success: false,
        message: "Shift not found",
      });
    }

    const Employee = require("../models/Employee");
    const assignedEmployees = await Employee.countDocuments({
      shift: shift._id,
      status: "active",
    });

    if (assignedEmployees > 0) {
      return res.status(400).json({
        success: false,
        message:
          "This shift is assigned to active employees. Deactivate it instead.",
      });
    }

    shift.status = "inactive";
    await shift.save();

    return res.status(200).json({
      success: true,
      message: "Shift deactivated successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getAllShifts,
  getShiftById,
  createShift,
  updateShift,
  deleteShift,
};
