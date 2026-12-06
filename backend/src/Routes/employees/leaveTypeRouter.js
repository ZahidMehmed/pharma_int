const express = require("express");
const leaveTperouter = express.Router();
const protect = require("../../MiddleWares/Autherization");
const { checkPermission } = require("../../MiddleWares/Permissions");
const activityLogger = require("../../MiddleWares/activityLogger");
const { uploadImage } = require("../../MiddleWares/Multer");
const { dateFilter } = require("../../MiddleWares/dateFilter");
const {
  getAllLeaveTypes,
  getLeaveTypeById,
  createLeaveType,
  updateLeaveType,
  deleteLeaveType,
} = require("../../Controllers/Employees/leaveTpeController");

// employee: ["view", "add", "edit", "status"];
// checkPermission("employee", "add"),
//   activityLogger("employee", "Created", "New Employee registered"),

leaveTperouter.get(
  "/list",
  protect,
  dateFilter("createdAt"),
  checkPermission("leaveType", "view"),
  getAllLeaveTypes,
);
leaveTperouter.get(
  "/:id",
  protect,
  checkPermission("leaveType", "view"),
  getLeaveTypeById,
);
leaveTperouter.post(
  "/",
  protect,
  checkPermission("leaveType", "add"),
  activityLogger("leaveType", "add", "added the new leave reques"),
  createLeaveType,
);
leaveTperouter.put(
  "/:id",
  protect,
  checkPermission("leaveType", "edit"),
  activityLogger("leaveType", "udpated", "updated the leaves"),
  updateLeaveType,
);
leaveTperouter.delete(
  "/:id",
  protect,
  checkPermission("leaveType", "edit"),
  activityLogger("leaveType", "deleted", "deleted"),
  deleteLeaveType,
);

module.exports = { leaveTperouter };
