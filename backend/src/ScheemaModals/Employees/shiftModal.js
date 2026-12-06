const mongoose = require("mongoose");

const shiftSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    isOvernight: {
      type: Boolean,
      default: false,
    },
    breakMinutes: {
      type: Number,
      default: 60,
      min: 0,
    },
    graceMinutes: {
      type: Number,
      default: 15,
      min: 0,
    },
    workingDays: {
      type: [String],
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      default: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    },
    attendanceRules: {
      fullDay: {
        type: Number,
        default: 75,
        min: 1,
        max: 100,
      },
      halfDay: {
        type: Number,
        default: 40,
        min: 1,
        max: 100,
      },
      quarterDay: {
        type: Number,
        default: 1,
        min: 1,
        max: 100,
      },
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true },
);

shiftSchema.pre("validate", function () {
  if (this.startTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(this.startTime)) {
    this.invalidate("startTime", "Invalid start time");
  }

  if (this.endTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(this.endTime)) {
    this.invalidate("endTime", "Invalid end time");
  }

  if (this.attendanceRules) {
    const { fullDay, halfDay, quarterDay } = this.attendanceRules;

    if (!(fullDay > halfDay && halfDay > quarterDay)) {
      this.invalidate(
        "attendanceRules",
        "Thresholds must be in descending order",
      );
    }
  }
});

module.exports = mongoose.model("Shift", shiftSchema);
