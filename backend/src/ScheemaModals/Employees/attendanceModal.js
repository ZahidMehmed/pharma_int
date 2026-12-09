const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeamMember",
      required: true,
    },
    dateKey: {
      type: String,
      required: true,
    },
    shift: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shift",
      required: true,
    },
    shiftSnapshot: {
      startTime: String,
      endTime: String,
      breakMinutes: Number,
      graceMinutes: Number,
      isOvernight: Boolean,
      requiredMinutes: Number,
      attendanceRules: {
        fullDay: Number,
        halfDay: Number,
        quarterDay: Number,
      },
    },
    dutyStart: {
      type: Date,
      required: true,
    },
    dutyEnd: {
      type: Date,
      required: true,
    },
    checkIn: {
      type: Date,
      default: null,
    },
    checkOut: {
      type: Date,
      default: null,
    },
    workingMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    lateMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    lateReason: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "present",
        "half-day",
        "quarter-day",
        "absent",
        "leave",
        "holiday",
        "off-day",
      ],
      default: "pending",
    },
    source: {
      type: String,
      enum: ["employee", "admin", "system", "qr"],
      default: "employee",
    },
    isManual: {
      type: Boolean,
      default: false,
    },
    manualStatus: {
      type: String,
      enum: [
        "present",
        "half-day",
        "quarter-day",
        "absent",
        "leave",
        "holiday",
        "off-day",
        null,
      ],
      default: null,
    },
    manualReason: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    leave: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Leave",
      default: null,
    },
  },
  { timestamps: true },
);

attendanceSchema.index({ employee: 1, dateKey: 1 }, { unique: true });

attendanceSchema.index({ dateKey: 1, status: 1 });
attendanceSchema.index({ employee: 1, dateKey: -1 });

module.exports = mongoose.model("attendance", attendanceSchema);
