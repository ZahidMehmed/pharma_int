const cron = require("node-cron");
const Attendance = require("../ScheemaModals/Employees/attendanceModal");
const Employee = require("../ScheemaModals/Administrations/userModal");
const Leave = require("../ScheemaModals/Employees/leaveModal");
const mongoose = require("mongoose");

const TIME_ZONE = "Asia/Karachi";

const getDateKey = (date) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

const getPreviousDate = (dateKey) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day - 1));
  return date.toISOString().slice(0, 10);
};

const getDayName = (dateKey) => {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "long",
  }).format(new Date(`${dateKey}T12:00:00+05:00`));
};

const getDutyDates = (dateKey, shift) => {
  const dutyStart = new Date(`${dateKey}T${shift.startTime}:00+05:00`);

  const dutyEnd = new Date(`${dateKey}T${shift.endTime}:00+05:00`);

  if (shift.isOvernight || dutyEnd <= dutyStart) {
    dutyEnd.setDate(dutyEnd.getDate() + 1);
  }

  return { dutyStart, dutyEnd };
};

const runAttendanceCron = async () => {
  try {
    const Employee = mongoose.model("TeamMember");
    const Attendance = mongoose.model("attendance");
    const Leave = mongoose.model("Leave");

    const now = new Date();
    const today = getDateKey(now);
    const yesterday = getPreviousDate(today);

    const employees = await Employee.find({
      status: "active",
      shift: { $ne: null },
    }).populate({
      path: "shift",
      match: { status: "active" },
    });

    for (const employee of employees) {
      const shift = employee.shift;

      if (!shift) continue;

      for (const dateKey of [yesterday, today]) {
        const dayName = getDayName(dateKey);

        if (!shift.workingDays.includes(dayName)) continue;

        const { dutyStart, dutyEnd } = getDutyDates(dateKey, shift);

        if (now <= dutyEnd) continue;

        const approvedLeave = await Leave.findOne({
          employee: employee._id,
          status: "approved",
          startDate: { $lte: dateKey },
          endDate: { $gte: dateKey },
        }).select("_id");

        if (approvedLeave) continue;

        const existingAttendance = await Attendance.findOne({
          employee: employee._id,
          dateKey,
        });

        if (existingAttendance) continue;

        try {
          await Attendance.create({
            employee: employee._id,
            dateKey,
            shift: shift._id,
            shiftSnapshot: {
              startTime: shift.startTime,
              endTime: shift.endTime,
              breakMinutes: shift.breakMinutes,
              graceMinutes: shift.graceMinutes,
              isOvernight: shift.isOvernight,
              requiredMinutes: Math.max(
                0,
                Math.floor((dutyEnd - dutyStart) / 60000) - shift.breakMinutes,
              ),
              attendanceRules: {
                fullDay: shift.attendanceRules.fullDay,
                halfDay: shift.attendanceRules.halfDay,
                quarterDay: shift.attendanceRules.quarterDay,
              },
            },
            dutyStart,
            dutyEnd,
            status: "absent",
            source: "system",
            isManual: false,
          });
        } catch (error) {
          if (error.code !== 11000) {
            console.error(
              `Attendance cron error for ${employee._id}:`,
              error.message,
            );
          }
        }
      }
    }
  } catch (error) {
    console.error("Attendance cron failed:", error.message);
  }
};

const startAttendanceCron = () => {
  cron.schedule("* * * * *", runAttendanceCron, {
    timezone: TIME_ZONE,
  });

  console.log("Attendance cron started");
};

module.exports = startAttendanceCron;
