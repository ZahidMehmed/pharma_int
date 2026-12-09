const TeamMember = require("../../ScheemaModals/Administrations/userModal");
const Shift = require("../../ScheemaModals/Employees/shiftModal");
const { deleteCloudinaryImage } = require("../../MiddleWares/Multer");
const mongoose = require("mongoose");
const crypto = require("crypto");
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const handleError = (res, error) => {
  res.status(error.code === 11000 ? 409 : 500).json({
    success: false,
    message:
      error.code === 11000
        ? `${Object.keys(error.keyValue)[0]} already exists`
        : error.message,
  });
};

const getAllEmployees = async (req, res) => {
  try {
    const { page, limit } = req.pagination;

    const filter = {
      ...(limit === "all" ? {} : req.dateQuery || {}),
    };

    const status = String(req.query.status || "all").toLowerCase();
    const search = String(req.query.search || "").trim();
    const shift = String(req.query.shift || "all").trim();

    if (status === "active" || status === "inactive") {
      filter.status = status;
    }

    if (shift !== "all") {
      filter.shift = shift;
    }

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { name: searchRegex },
        { employeeId: searchRegex },
        { designation: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
      ];
    }

    const query = TeamMember.find(filter)
      .populate("shift", "name startTime endTime")
      .sort({ createdAt: -1 });

    if (limit !== "all") {
      query.skip((page - 1) * limit).limit(limit);
    }

    const [employees, total] = await Promise.all([
      query,
      TeamMember.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: employees,
      pagination: {
        page,
        limit,
        total,
        totalPages: limit === "all" ? 1 : Math.ceil(total / limit),
      },
    });
  } catch (error) {
    handleError(res, error);
  }
};

const getEmployeeById = async (req, res) => {
  try {
    const employee = await TeamMember.findById(req.params.id)
      .select("+qrToken")
      .populate("shift", "name startTime endTime breakMinutes graceMinutes");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const createEmployee = async (req, res) => {
  try {
    const {
      employeeId,
      name,
      email,
      designation,
      shift,
      phone,
      address,
      joiningDate,
      dutyStartTime,
      dutyEndTime,
      workingHours,
      status,
    } = req.body;

    if (!employeeId || !name || !designation || !shift) {
      return res.status(400).json({
        success: false,
        message: "Employee ID, name, designation and shift are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(shift)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shift ID",
      });
    }

    const shiftExists = await Shift.findOne({
      _id: shift,
      status: "active",
    });

    if (!shiftExists) {
      return res.status(400).json({
        success: false,
        message: "Selected shift not found or inactive",
      });
    }

    const existingEmployee = await TeamMember.findOne({ employeeId });

    if (existingEmployee) {
      return res.status(409).json({
        success: false,
        message: "Employee ID already exists",
      });
    }

    const qrToken = crypto.randomBytes(32).toString("hex");

    const employee = await TeamMember.create({
      employeeId,
      name,
      designation,
      profileImage: req.file?.path || "",
      phone,
      email,
      address,
      joiningDate,
      shift,
      dutyStartTime,
      dutyEndTime,
      workingHours: Number(workingHours) || 0,
      status: status || "active",
      isActive: (status || "active") === "active",
      qrToken,
      qrEnabled: true,
    });

    const populatedEmployee = await TeamMember.findById(employee._id)
      .populate("shift", "name startTime endTime")
      .select("+qrToken");

    return res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: populatedEmployee,
    });
  } catch (error) {
    if (req.file?.path) {
      await deleteCloudinaryImage(req.file.path);
    }

    return handleError(res, error);
  }
};

const updateEmployee = async (req, res) => {
  try {
    const employee = await TeamMember.findById(req.params.id).select(
      "+qrToken",
    );

    if (!employee) {
      if (req.file?.path) await deleteCloudinaryImage(req.file.path);

      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (req.body.shift !== undefined) {
      if (!req.body.shift || !mongoose.Types.ObjectId.isValid(req.body.shift)) {
        if (req.file?.path) await deleteCloudinaryImage(req.file.path);

        return res.status(400).json({
          success: false,
          message: "Valid shift ID is required",
        });
      }

      const shiftExists = await Shift.findOne({
        _id: req.body.shift,
        status: "active",
      });

      if (!shiftExists) {
        if (req.file?.path) await deleteCloudinaryImage(req.file.path);

        return res.status(400).json({
          success: false,
          message: "Selected shift not found or inactive",
        });
      }
    }

    const oldImage = employee.profileImage;

    const allowedFields = [
      "employeeId",
      "name",
      "email",
      "designation",
      "phone",
      "address",
      "joiningDate",
      "shift",
      "dutyStartTime",
      "dutyEndTime",
      "workingHours",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        employee[field] =
          field === "workingHours"
            ? Number(req.body[field]) || 0
            : req.body[field];
      }
    });

    if (req.body.status !== undefined) {
      employee.isActive = req.body.status === "active";
    }

    if (req.file?.path) {
      employee.profileImage = req.file.path;
    }

    if (!employee.qrToken) {
      employee.qrToken = crypto.randomBytes(32).toString("hex");
    }

    if (employee.qrEnabled === undefined || employee.qrEnabled === null) {
      employee.qrEnabled = true;
    }

    await employee.save();

    if (req.file?.path && oldImage) {
      await deleteCloudinaryImage(oldImage);
    }

    const updatedEmployee = await TeamMember.findById(employee._id)
      .populate("shift", "name startTime endTime")
      .select("+qrToken");

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: updatedEmployee,
    });
  } catch (error) {
    if (req.file?.path) {
      await deleteCloudinaryImage(req.file.path);
    }

    return handleError(res, error);
  }
};

const updateEmployeeStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee status",
      });
    }

    const employee = await TeamMember.findByIdAndUpdate(
      req.params.id,
      {
        status,
        isActive: status === "active",
      },
      { new: true, runValidators: true },
    ).populate("shift", "name startTime endTime");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Employee ${status} successfully`,
      data: employee,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const employee = await TeamMember.findByIdAndUpdate(
      req.params.id,
      {
        status: "inactive",
        isActive: false,
      },
      { new: true, runValidators: true },
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Employee deactivated successfully",
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
  deleteEmployee,
};
