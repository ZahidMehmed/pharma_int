import { Routes, Route } from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import "./assets/css/table.css";
import { store } from "./StoreAndHooks/Store";
import ErrorPopup from "./components/ErrorPopup";
import AdminLogin from "./Pages/Auth/Adminlogin";
import Dashboard from "./Pages/Admin/Worksapce/Overview";
import AdminLayout from "./layouts/AdminLayout";
import SaleAndInvoice from "./Pages/Admin/Worksapce/Sale&Invoice";
import Purchases from "./Pages/Admin/Worksapce/Purchases";
import Customers from "./Pages/Admin/Worksapce/Customers";
import Suppliers from "./Pages/Admin/Worksapce/Suppliers";
import Products from "./Pages/Admin/Inventory/Products";
import Brand from "./Pages/Admin/Inventory/Brand";
import Units from "./Pages/Admin/Inventory/Units";
import StockOverview from "./Pages/Admin/Inventory/StockOverview";
import SaleReturns from "./Pages/Admin/Accounting/SaleReturns";
import PurchaseReturns from "./Pages/Admin/Accounting/PurchaseReturns";
import Expense from "./Pages/Admin/Accounting/Expense";
import ExpenseCategories from "./Pages/Admin/Accounting/ExpenseCategories";
import Payments from "./Pages/Admin/Accounting/Payments";
import Reports from "./Pages/Admin/Accounting/Reports";
import TeamPermissions from "./Pages/Admin/Administration/TeamPermissions";
import Roles from "./Pages/Admin/Administration/Roles";
import Settings from "./Pages/Admin/Administration/Settings";
import ActivityLog from "./Pages/Admin/Administration/ActivityLog";
import ProtectedRoute from "./components/Protected";
import NotFound from "./Pages/Auth/Page404";
import SaltFormulas from "./Pages/Admin/Inventory/Categories";
import Employees from "./Pages/Admin/EmployeAndAttendance/Employess";
import ShiftManagement from "./Pages/Admin/EmployeAndAttendance/shifts";
import AttendanceList from "./Pages/Admin/EmployeAndAttendance/Attendance";
import LeaveTypeManagement from "./Pages/Admin/EmployeAndAttendance/LeaveType";
import LeaveManagement from "./Pages/Admin/EmployeAndAttendance/Leave";
import QRScanner from "./Pages/User/QRscan";
const routeConfig = [
  { path: "/", element: Dashboard, index: true },
  { path: "sales-invoices", element: SaleAndInvoice },
  { path: "purchases", element: Purchases },
  { path: "customers", element: Customers },
  { path: "distributors", element: Suppliers },
  { path: "products", element: Products },
  { path: "formula", element: SaltFormulas },
  { path: "company", element: Brand },
  { path: "Units", element: Units },
  { path: "stocks", element: StockOverview },
  { path: "sale-return", element: SaleReturns },
  { path: "purchase-return", element: PurchaseReturns },
  { path: "expense", element: Expense },
  { path: "exense-categories", element: ExpenseCategories },
  { path: "payments", element: Payments },
  { path: "reports", element: Reports },
  { path: "team-permissions", element: TeamPermissions, rolesOnly: true },
  { path: "team-roles", element: Roles, rolesOnly: true },
  { path: "setting", element: Settings },
  { path: "employees", element: Employees, rolesOnly: true },
  { path: "attendance", element: AttendanceList },
  { path: "shift", element: ShiftManagement, rolesOnly: true },
  { path: "leaves", element: LeaveManagement },
  { path: "leave-type", element: LeaveTypeManagement, rolesOnly: true },
  { path: "activity-log", element: ActivityLog, rolesOnly: true },
];

function AppRoutes() {
  const { roles = [] } = useSelector((state) => state.auth);

  const roleSlugs = roles.map((role) =>
    (typeof role === "string" ? role : role?.slug || "").toLowerCase(),
  );

  const canManageEmployees = roleSlugs.some((slug) =>
    ["super-admin", "owner"].includes(slug),
  );

  const filteredRoutes = routeConfig.filter(
    (route) => !route.rolesOnly || canManageEmployees,
  );

  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      <Route path="/qr-attendance" element={<QRScanner />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<AdminLayout />}>
          {filteredRoutes.map(({ path, element: Component, index }) => (
            <Route
              key={path}
              index={index}
              path={index ? undefined : path}
              element={<Component />}
            />
          ))}

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <Provider store={store}>
      <ErrorPopup />
      <AppRoutes />
    </Provider>
  );
}

export default App;
