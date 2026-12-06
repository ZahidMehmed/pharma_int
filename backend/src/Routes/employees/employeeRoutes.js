const express = require("express");
const employeeRouter = express.Router();
const protect = require("../../MiddleWares/Autherization");
const { checkPermission } = require("../../MiddleWares/Permissions");
const activityLogger = require("../../MiddleWares/activityLogger");
const { uploadImage } = require("../../MiddleWares/Multer");
const { dateFilter } = require("../../MiddleWares/dateFilter");

const {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
  deleteEmployee,
} = require("../../Controllers/Employees/employeeController");

employeeRouter.get("/list", protect, dateFilter("createdAt"), getAllEmployees);

employeeRouter.get(
  "/:id",
  protect,
  checkPermission("employee", "view"),
  getEmployeeById,
);

employeeRouter.post(
  "/add",
  protect,
  activityLogger("employee", "Created", "New Employee registered"),
  uploadImage("profileImage"),
  createEmployee,
);

employeeRouter.put(
  "/update/:id",
  protect,
  activityLogger("employee", "updated", "Updated employee information"),
  uploadImage("profileImage"),
  updateEmployee,
);

employeeRouter.patch(
  "/:id/status",
  protect,
  activityLogger("employee", "status", "Updated employee status"),
  updateEmployeeStatus,
);

employeeRouter.delete(
  "/:id",
  protect,
  activityLogger("employee", "deleted", "Deleted employee"),
  deleteEmployee,
);

module.exports = { employeeRouter };
