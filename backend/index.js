require("dotenv").config();
const connectDB = require("./db/config");

const express = require("express");
const app = express();
const path = require("path");
const cors = require("cors");
const bodyParser = require("body-parser");

app.use(
  cors({
    origin: ["http://localhost:5173", "https://pharmaint.vercel.app"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "./src/uploads")));
app.get("/", (req, res) => {
  res.send("MyHissab Backend is running successfully!");
});

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message,
    });
  }
});

const startAttendanceCron = require("./src/MiddleWares/cronJobs");
startAttendanceCron();
// Import routes
const { customerRouter } = require("./src/Routes/customerRoute");
app.use("/customers", customerRouter);

const { supplierRouter } = require("./src/Routes/supplierRoute");
app.use("/suppliers", supplierRouter);

const { categoryRouter } = require("./src/Routes/categoryRoute");
app.use("/categories", categoryRouter);

const { brandRouter } = require("./src/Routes/brandRoute");
app.use("/brands", brandRouter);

const { unitRouter } = require("./src/Routes/unitRoute");
app.use("/units", unitRouter);

const { productRouter } = require("./src/Routes/productRoute");
app.use("/products", productRouter);

const { salesInvoiceRouter } = require("./src/Routes/salesInvoiceRouter");
app.use("/sale-invoices", salesInvoiceRouter);

const { purchaseInvoiceRouter } = require("./src/Routes/purchaseInvoiceRouter");
app.use("/purchase-invoices", purchaseInvoiceRouter);

const { paymentRouter } = require("./src/Routes/paymentRoutes");
app.use("/payments", paymentRouter);

const { expCategoryRouter } = require("./src/Routes/expCategoryRouter");
app.use("/expense-categories", expCategoryRouter);

const { expenseRouter } = require("./src/Routes/expenseRouter");
app.use("/expenses", expenseRouter);

const { roleRouter } = require("./src/Routes/roleRoutes");
app.use("/roles", roleRouter);

const { userRouter } = require("./src/Routes/userRouter");
app.use("/users", userRouter);

const { reportRouter } = require("./src/Routes/reportRouter");
app.use("/reports", reportRouter);

const { settingRouter } = require("./src/Routes/settingRouter");
app.use("/settings", settingRouter);

const { activityLogRouter } = require("./src/Routes/activityLogRouter");
app.use("/activity-logs", activityLogRouter);

///
const { employeeRouter } = require("./src/Routes/employees/employeeRoutes");
app.use("/employees", employeeRouter);

const { shiftRouter } = require("./src/Routes/employees/shiftRouter");
app.use("/shifts", shiftRouter);

const { attendRouter } = require("./src/Routes/employees/attendRouter");
app.use("/attendances", attendRouter);
const { leaveTperouter } = require("./src/Routes/employees/leaveTypeRouter");
app.use("/leave-types", leaveTperouter);

const { leaveRouter } = require("./src/Routes/employees/leaveRouter");
app.use("/leaves", leaveRouter);

if (process.env.NODE_ENV !== "production") {
  app.listen(5000, () => console.log("Server running on port 5000"));
}

module.exports = app;
