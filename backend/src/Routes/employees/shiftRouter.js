const express = require("express");
const shiftRouter = express.Router();
const protect = require("../../MiddleWares/Autherization");
const { checkPermission } = require("../../MiddleWares/Permissions");
const activityLogger = require("../../MiddleWares/activityLogger");
const { uploadImage } = require("../../MiddleWares/Multer");
const { dateFilter } = require("../../MiddleWares/dateFilter");
const {
  getAllShifts,
  getShiftById,
  createShift,
  updateShift,
  deleteShift,
} = require("../../Controllers/Employees/shiftController");

shiftRouter.get(
  "/",
  protect,
  checkPermission("shift", "view"),
  dateFilter("createdAt"),
  getAllShifts,
);
shiftRouter.get("/:id", checkPermission("shift", "view"), getShiftById);
shiftRouter.post(
  "/",
  protect,
  activityLogger("Create", "shift"),
  checkPermission("shift", "add"),
  activityLogger("shift", "Created", "New Shift recorded"),
  createShift,
);
shiftRouter.put(
  "/:id",
  protect,
  checkPermission("shift", "edit"),
  activityLogger("shift", "updated", "Shift record recorded"),
  activityLogger("update", "Employee"),
  updateShift,
);
shiftRouter.delete(
  "/:id",
  protect,
  checkPermission("shift", "add"),
  activityLogger("shift", "delete", "record deleted"),
  activityLogger("delete", "Employee"),
  deleteShift,
);

module.exports = { shiftRouter };
