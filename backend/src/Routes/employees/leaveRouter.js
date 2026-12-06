const express = require("express");
const leaveRouter = express.Router();
const protect = require("../../MiddleWares/Autherization");
const { checkPermission } = require("../../MiddleWares/Permissions");
const activityLogger = require("../../MiddleWares/activityLogger");
const { uploadImage } = require("../../MiddleWares/Multer");
const { dateFilter } = require("../../MiddleWares/dateFilter");
// employee: ["view", "add", "edit", "status"];
// checkPermission("employee", "add"),
//   activityLogger("employee", "Created", "New Employee registered"),
const {
  getAllLeaves,
  getLeaveById,
  createLeave,
  updateLeave,
  updateLeaveStatus,
} = require("../../Controllers/Employees/leaveController");

leaveRouter.get(
  "/",
  protect,
  dateFilter("createdAt"),
  checkPermission("leave", "view"),
  getAllLeaves,
);
leaveRouter.get("/:id", checkPermission("leave", "view"), getLeaveById);
leaveRouter.post(
  "/",
  protect,
  checkPermission("leave", "add"),
  activityLogger("leave", "Created", "New Leave requested "),
  createLeave,
);
leaveRouter.put(
  "/:id",
  protect,
  checkPermission("leave", "edit"),
  activityLogger("leave", "updted", "New Employee registered"),
  updateLeave,
);
leaveRouter.patch(
  "/:id/status",
  protect,
  activityLogger("leave", "status", "status updated"),
  checkPermission("leave", "status"),
  updateLeaveStatus,
);

module.exports = { leaveRouter };
