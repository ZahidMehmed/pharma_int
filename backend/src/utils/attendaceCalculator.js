const calculateAttendance = ({
  checkIn,
  checkOut,
  dutyStart,
  dutyEnd,
  breakMinutes = 0,
  graceMinutes = 15,
  attendanceRules = {
    fullDay: 75,
    halfDay: 40,
    quarterDay: 1,
  },
  manualStatus = null,
}) => {
  if (!checkIn || !checkOut) {
    return {
      status: "pending",
      workingMinutes: 0,
      lateMinutes: 0,
      isLate: false,
    };
  }

  const actualCheckIn = new Date(checkIn);
  const actualCheckOut = new Date(checkOut);
  const scheduledStart = new Date(dutyStart);
  const scheduledEnd = new Date(dutyEnd);

  if (actualCheckOut <= actualCheckIn || scheduledEnd <= scheduledStart) {
    throw new Error("Invalid check-in or check-out time");
  }

  const grossMinutes = Math.floor((actualCheckOut - actualCheckIn) / 60000);

  const workingMinutes = Math.max(0, grossMinutes - breakMinutes);

  const requiredMinutes = Math.max(
    0,
    Math.floor((scheduledEnd - scheduledStart) / 60000) - breakMinutes,
  );

  const lateMinutes = Math.max(
    0,
    Math.floor((actualCheckIn - scheduledStart) / 60000),
  );

  const isLate = lateMinutes > graceMinutes;

  const percentage = requiredMinutes
    ? (workingMinutes / requiredMinutes) * 100
    : 0;

  let status = "absent";

  if (percentage >= attendanceRules.fullDay) {
    status = "present";
  } else if (percentage >= attendanceRules.halfDay) {
    status = "half-day";
  } else if (percentage >= attendanceRules.quarterDay) {
    status = "quarter-day";
  }

  return {
    status: manualStatus || status,
    automaticStatus: status,
    workingMinutes,
    lateMinutes,
    isLate,
  };
};

module.exports = calculateAttendance;
