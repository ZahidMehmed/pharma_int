const mongoose = require("mongoose");

const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const leaveSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeamMember",
      required: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TeamMember",
      default: null,
    },
    leaveType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LeaveType",
      required: true,
    },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    startDuration: {
      type: String,
      enum: ["full-day", "half-day", "quarter-day"],
      default: "full-day",
    },
    endDuration: {
      type: String,
      enum: ["full-day", "half-day", "quarter-day"],
      default: "full-day",
    },
    duration: {
      type: String,
      enum: ["full-day", "half-day", "quarter-day"],
      default: "full-day",
    },
    totalLeaveDays: { type: Number, required: true, min: 0.25 },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    approvedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: "" },
    cancellationReason: { type: String, default: "" },
  },
  { timestamps: true },
);

leaveSchema.pre("validate", function () {
  if (this.startDate && !isValidDate(this.startDate)) {
    this.invalidate("startDate", "Invalid date format. Use YYYY-MM-DD");
  }

  if (this.endDate && !isValidDate(this.endDate)) {
    this.invalidate("endDate", "Invalid date format. Use YYYY-MM-DD");
  }

  if (
    isValidDate(this.startDate) &&
    isValidDate(this.endDate) &&
    this.startDate > this.endDate
  ) {
    this.invalidate("endDate", "End date cannot be before start date");
  }
});

module.exports = mongoose.model("Leave", leaveSchema);
