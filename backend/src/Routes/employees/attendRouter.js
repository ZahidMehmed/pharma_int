const express = require("express");
const attendRouter = express.Router();
const protect = require("../../MiddleWares/Autherization");
const { checkPermission } = require("../../MiddleWares/Permissions");
const activityLogger = require("../../MiddleWares/activityLogger");
const { dateFilter } = require("../../MiddleWares/dateFilter");
const {
  getAllAttendances,
  getAttendanceById,
  // checkIn,
  // checkOut,
  updateAttendance,
  getEmployeeAttendanceReport,
  scanEmployeeQR,
} = require("../../Controllers/Employees/attendController");
// employee: ["view", "add", "edit", "status"];
// checkPermission("employee", "add"),
//   activityLogger("employee", "Created", "New Employee registered"),
attendRouter.get(
  "/list",
  protect,
  dateFilter("createdAt"),
  checkPermission("attendance", "view"),
  getAllAttendances,
);
attendRouter.get(
  "/:id",
  protect,
  checkPermission("attendance", "view"),
  getAttendanceById,
);
// attendRouter.post(
//   "/check-in",
//   protect,
//   checkPermission("attendance", "add"),
//   checkIn,
// );
// attendRouter.post(
//   "/check-out",
//   protect,
//   checkPermission("attendance", "add"),
//   checkOut,
// );
attendRouter.put(
  "/:id",
  protect,
  checkPermission("attendance", "edit"),
  activityLogger(
    "employee",
    "updated",
    "attendance record updagted registered",
  ),
  updateAttendance,
);
attendRouter.get(
  "/employee/:employeeId/report",
  protect,
  checkPermission("attendance", "edit"),
  getEmployeeAttendanceReport,
);
attendRouter.post("/qr/scan", scanEmployeeQR);
module.exports = { attendRouter };
