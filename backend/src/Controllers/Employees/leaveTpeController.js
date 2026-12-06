const Leave = require("../../ScheemaModals/Employees/leaveModal");
const LeaveType = require("../../ScheemaModals/Employees/leavetypeModal");

const handleError = (res, error) => {
  console.error("Leave Type Error:", error);
  return res.status(500).json({
    success: false,
    message: error.message || "Something went wrong",
  });
};

const getAllLeaveTypes = async (req, res) => {
  try {
    const { search = "", status = "all" } = req.query;
    const { page, limit } = req.pagination;

    const filter = {
      ...(limit === "all" ? {} : req.dateQuery || {}),
    };

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i",
      );

      filter.$or = [{ name: searchRegex }, { description: searchRegex }];
    }

    if (status === "active") {
      filter.status = "active";
    } else if (status === "inactive") {
      filter.status = "inactive";
    } else if (status !== "all") {
      return res.status(400).json({
        success: false,
        message: "Status must be active, inactive, or all",
      });
    }

    const query = LeaveType.find(filter).sort({
      createdAt: -1,
      _id: -1,
    });

    if (limit !== "all") {
      query.skip((page - 1) * limit).limit(limit);
    }

    const [leaveTypes, totalLeaveTypes] = await Promise.all([
      query,
      LeaveType.countDocuments(filter),
    ]);

    const totalPages = limit === "all" ? 1 : Math.ceil(totalLeaveTypes / limit);

    return res.status(200).json({
      success: true,
      pagination: {
        totalLeaveTypes,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage: limit === "all" ? false : page < totalPages,
        hasPrevPage: limit === "all" ? false : page > 1,
      },
      count: leaveTypes.length,
      data: leaveTypes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getLeaveTypeById = async (req, res) => {
  try {
    const leaveType = await LeaveType.findById(req.params.id);

    if (!leaveType) {
      return res.status(404).json({
        success: false,
        message: "Leave type not found",
      });
    }

    return res.status(200).json({
      success: true,
      leaveType,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createLeaveType = async (req, res) => {
  try {
    const { name, description, isPaid, annualLimit } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Leave type name is required",
      });
    }

    const existing = await LeaveType.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Leave type already exists",
      });
    }

    const leaveType = await LeaveType.create({
      name: name.trim(),
      description,
      isPaid: isPaid ?? true,
      annualLimit:
        annualLimit === "" || annualLimit === undefined
          ? null
          : Number(annualLimit),
    });

    return res.status(201).json({
      success: true,
      message: "Leave type created successfully",
      leaveType,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Leave type already exists",
      });
    }

    return handleError(res, error);
  }
};

const updateLeaveType = async (req, res) => {
  try {
    const leaveType = await LeaveType.findById(req.params.id);

    if (!leaveType) {
      return res.status(404).json({
        success: false,
        message: "Leave type not found",
      });
    }

    const { name, description, isPaid, annualLimit, status } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Leave type name cannot be empty",
        });
      }

      const existing = await LeaveType.findOne({
        _id: { $ne: req.params.id },
        name: { $regex: `^${name.trim()}$`, $options: "i" },
      });

      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Leave type already exists",
        });
      }

      leaveType.name = name.trim();
    }

    if (description !== undefined) leaveType.description = description;
    if (isPaid !== undefined) leaveType.isPaid = isPaid;

    if (annualLimit !== undefined) {
      leaveType.annualLimit =
        annualLimit === "" || annualLimit === null ? null : Number(annualLimit);
    }

    if (status !== undefined) {
      if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid leave type status",
        });
      }

      if (status === "inactive") {
        const pendingLeaves = await Leave.countDocuments({
          leaveType: leaveType._id,
          status: "pending",
        });

        if (pendingLeaves > 0) {
          return res.status(400).json({
            success: false,
            message: "This leave type has pending applications",
          });
        }
      }

      leaveType.status = status;
    }

    await leaveType.save();

    return res.status(200).json({
      success: true,
      message: "Leave type updated successfully",
      leaveType,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteLeaveType = async (req, res) => {
  try {
    const leaveType = await LeaveType.findById(req.params.id);

    if (!leaveType) {
      return res.status(404).json({
        success: false,
        message: "Leave type not found",
      });
    }

    const pendingLeaves = await Leave.countDocuments({
      leaveType: leaveType._id,
      status: "pending",
    });

    if (pendingLeaves > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot deactivate leave type with pending applications",
      });
    }

    leaveType.status = "inactive";
    await leaveType.save();

    return res.status(200).json({
      success: true,
      message: "Leave type deactivated successfully",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getAllLeaveTypes,
  getLeaveTypeById,
  createLeaveType,
  updateLeaveType,
  deleteLeaveType,
};
