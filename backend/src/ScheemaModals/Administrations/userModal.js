const mongoose = require("mongoose");
const { ALL_PERMISSIONS } = require("./permission");

const teamMemberSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
    profileImage: {
      type: String,
      default: "",
    },
    designation: {
      type: String,
      default: "",
      trim: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    address: {
      type: String,
      default: "",
      trim: true,
    },
    joiningDate: {
      type: Date,
      default: Date.now,
    },
    shift: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shift",
      default: null,
    },
    dutyStartTime: {
      type: String,
      default: "",
    },
    dutyEndTime: {
      type: String,
      default: "",
    },
    workingHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    qrToken: {
      type: String,
      default: null,
      select: false,
    },
    qrEnabled: {
      type: Boolean,
      default: true,
    },
    assignedRoles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Role",
      },
    ],
    individualPermissions: {
      type: [String],
      enum: ALL_PERMISSIONS,
      default: [],
    },
    permissionsCustomized: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("TeamMember", teamMemberSchema);
