import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { QrCode } from "lucide-react";
import EmployeeQRModal from "../Forms/QRcodeView";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Users,
  UserRound,
  RefreshCw,
  Clock3,
  Phone,
  Mail,
  CalendarDays,
} from "lucide-react";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
  deleteEmployee,
  clearEmployeeError,
  clearEmployeeSuccess,
} from "../../../StoreAndHooks/slices/EmpAndAttend/EmpSlice";
import { getShifts } from "../../../StoreAndHooks/slices/EmpAndAttend/shiftSlice";
import EmployeeFormModal from "../Forms/EmpForm";
import DeleteModal from "../viewModals/DeleteModal";
import Pagination from "../../../components/Pagination";

const isValidDate = (value) => {
  if (!value || !String(value).trim()) return false;
  return !Number.isNaN(new Date(value).getTime());
};

export default function EmployeeManagement() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    employees = [],
    pagination = {},
    loading,
    actionLoading,
    error,
    success,
  } = useSelector((state) => state.employee || {});

  const { shifts = [] } = useSelector((state) => state.shift || {});
  const { settings } = useSelector((state) => state.businessSettings || {});

  const preferences = settings?.systemPreferences || {};
  const limit = preferences.paginationLimit || 10;
  const defaultPeriod = preferences.defaultPeriod || "all";
  const customStartDate = preferences.customStartDate;
  const customEndDate = preferences.customEndDate;

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(
    () => searchParams.get("search") || "",
  );
  const [status, setStatus] = useState(
    () => searchParams.get("status") || "all",
  );
  const [shift, setShift] = useState(() => searchParams.get("shift") || "all");
  const [page, setPage] = useState(() =>
    Math.max(1, Number(searchParams.get("page")) || 1),
  );
  const [refresh, setRefresh] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteEmployeeData, setDeleteEmployeeData] = useState(null);

  const period = searchParams.get("period") || defaultPeriod;
  const startDate = searchParams.get("startDate") || customStartDate;
  const endDate = searchParams.get("endDate") || customEndDate;

  const totalItems = pagination?.total || 0;
  const totalPages = pagination?.totalPages || 1;
  const startIndex =
    totalItems > 0 ? (limit === "all" ? 1 : (page - 1) * Number(limit) + 1) : 0;
  const currentItemsCount = employees.length;

  const refreshList = () => setRefresh((prev) => prev + 1);

  useEffect(() => {
    dispatch(getShifts({ page: 1, limit: "all", status: "active" }));
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const filters = {
      page,
      limit,
      search: debouncedSearch,
      status,
      shift,
      period,
    };

    if (period === "custom") {
      const validDates =
        isValidDate(startDate) &&
        isValidDate(endDate) &&
        new Date(startDate) <= new Date(endDate);

      if (validDates) {
        filters.startDate = startDate;
        filters.endDate = endDate;
      } else {
        filters.period = "all";
      }
    }

    const params = new URLSearchParams();

    params.set("page", String(page));

    if (debouncedSearch) params.set("search", debouncedSearch);
    if (status !== "all") params.set("status", status);
    if (shift !== "all") params.set("shift", shift);

    if (searchParams.has("period")) {
      params.set("period", period);
    }

    if (searchParams.has("startDate") && startDate) {
      params.set("startDate", startDate);
    }

    if (searchParams.has("endDate") && endDate) {
      params.set("endDate", endDate);
    }

    setSearchParams(params, { replace: true });
    dispatch(getEmployees(filters));
  }, [
    dispatch,
    page,
    limit,
    debouncedSearch,
    status,
    shift,
    period,
    startDate,
    endDate,
    refresh,
  ]);

  useEffect(() => {
    if (success) {
      setFormOpen(false);
      setSelectedEmployee(null);
      setDeleteOpen(false);
      setDeleteEmployeeData(null);
      dispatch(clearEmployeeSuccess());
    }
  }, [success, dispatch]);

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const handleSubmit = async (formData) => {
    const action = selectedEmployee
      ? updateEmployee({ id: selectedEmployee._id, ...formData })
      : createEmployee(formData);

    const result = await dispatch(action);

    if (result.meta.requestStatus === "fulfilled") {
      setFormOpen(false);
      setSelectedEmployee(null);
      refreshList();
    }
  };

  const handleEdit = (employee) => {
    setSelectedEmployee(employee);
    setFormOpen(true);
    dispatch(clearEmployeeError());
  };

  const handleDelete = async () => {
    if (!deleteEmployeeData?._id) return;

    const result = await dispatch(deleteEmployee(deleteEmployeeData._id));

    if (result.meta.requestStatus === "fulfilled") {
      setDeleteOpen(false);
      setDeleteEmployeeData(null);
      refreshList();
    }
  };

  const handleStatus = async (employee) => {
    const newStatus = employee.status === "active" ? "inactive" : "active";

    const result = await dispatch(
      updateEmployeeStatus({
        id: employee._id,
        status: newStatus,
      }),
    );

    if (result.meta.requestStatus === "fulfilled") {
      refreshList();
    }
  };

  const openCreate = () => {
    setSelectedEmployee(null);
    dispatch(clearEmployeeError());
    setFormOpen(true);
  };

  const handleReset = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("all");
    setShift("all");
    setPage(1);
  };
  const [qrOpen, setQrOpen] = useState(false);
  const [qrEmployee, setQrEmployee] = useState(null);

  const handleViewQR = (employee) => {
    setQrEmployee(employee);
    setQrOpen(true);
  };
  return (
    <div className="min-h-screen space-y-5 bg-[#F4FBF7] p-3 sm:p-5 lg:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
              <Users size={23} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
                Employee Management
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage your pharmacy staff and assigned shifts
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition hover:brightness-95"
        >
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Employee
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-800">
                {totalItems}
              </h3>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Users size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Active Employees</p>
          <h3 className="mt-1 text-2xl font-bold text-[#166534]">
            {employees.filter((item) => item.status === "active").length}
          </h3>
        </div>

        <div className="rounded-2xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Inactive Employees
          </p>
          <h3 className="mt-1 text-2xl font-bold text-rose-600">
            {employees.filter((item) => item.status === "inactive").length}
          </h3>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, ID, phone..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <select
            value={status}
            onChange={(e) => changeFilter(setStatus, e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={shift}
            onChange={(e) => changeFilter(setShift, e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="all">All Shifts</option>
            {shifts.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleReset}
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button onClick={() => dispatch(clearEmployeeError())}>×</button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#D1FAE5] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
          <div>
            <h2 className="font-bold text-slate-800">Employee Directory</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Employee details and duty assignments
            </p>
          </div>
          <button
            onClick={refreshList}
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left">
            <thead className="bg-[#ECFDF5] text-xs uppercase text-[#166534]">
              <tr>
                <th className="px-4 py-3 font-bold">Employee</th>
                <th className="px-4 py-3 font-bold">Contact</th>
                <th className="px-4 py-3 font-bold">Shift</th>
                <th className="px-4 py-3 font-bold">Joining Date</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">QR view</th>

                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-500">
                    <RefreshCw className="mx-auto mb-2 animate-spin text-emerald-600" />
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center">
                    <UserRound
                      size={32}
                      className="mx-auto mb-2 text-slate-300"
                    />
                    <p className="font-semibold text-slate-600">
                      No employees found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Add an employee to get started
                    </p>
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr
                    key={employee._id}
                    className="transition hover:bg-[#F8FCF9]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-50 text-emerald-700">
                          {employee.profileImage ? (
                            <img
                              src={employee.profileImage}
                              alt={employee.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <UserRound size={19} />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">
                            {employee.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {employee.employeeId} · {employee.designation}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="space-y-1 text-xs text-slate-500">
                        {employee.phone && (
                          <p className="flex items-center gap-1.5">
                            <Phone size={12} />
                            {employee.phone}
                          </p>
                        )}
                        {employee.email && (
                          <p className="flex items-center gap-1.5">
                            <Mail size={12} />
                            {employee.email}
                          </p>
                        )}
                        {!employee.phone && !employee.email && "—"}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Clock3 size={14} className="text-emerald-600" />
                        <div>
                          <p className="font-semibold">
                            {employee.shift?.name || "Not assigned"}
                          </p>
                          {employee.shift?.startTime && (
                            <p className="text-slate-400">
                              {employee.shift.startTime} -{" "}
                              {employee.shift.endTime}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        {employee.joiningDate
                          ? new Date(employee.joiningDate).toLocaleDateString()
                          : "—"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          employee.status === "active"
                            ? "bg-emerald-50 text-[#166534]"
                            : "bg-rose-50 text-rose-600"
                        }`}
                      >
                        {employee.status === "active" ? "Active" : "Inactive"}
                      </div>
                    </td>
                    <td>
                      {" "}
                      <button
                        onClick={() => handleViewQR(employee)}
                        className="rounded-lg border border-emerald-100 bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-100"
                        title="View Employee QR"
                      >
                        <QrCode size={15} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(employee)}
                          className="rounded-lg border border-emerald-100 bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-100"
                          title="Edit employee"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleStatus(employee)}
                          disabled={actionLoading}
                          title={
                            employee.status === "active"
                              ? "Deactivate Employee"
                              : "Activate Employee"
                          }
                          className={`rounded-lg border p-2 transition ${
                            employee.status === "active"
                              ? "border-amber-100 bg-amber-50 text-amber-600 hover:bg-amber-100"
                              : "border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          <RefreshCw size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 p-3">
          <Pagination
            totalItems={totalItems}
            startIndex={startIndex}
            currentItemsCount={currentItemsCount}
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      </div>

      <EmployeeFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setSelectedEmployee(null);
        }}
        onSubmit={handleSubmit}
        employee={selectedEmployee}
        shifts={shifts}
        loading={actionLoading}
      />

      <DeleteModal
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteEmployeeData(null);
        }}
        onConfirm={handleDelete}
        title="Deactivate Employee"
        description="Are you sure you want to deactivate this employee? The employee will no longer be active, but their previous attendance and records will be preserved."
        itemName={deleteEmployeeData?.name}
      />
      <EmployeeQRModal
        open={qrOpen}
        onClose={() => {
          setQrOpen(false);
          setQrEmployee(null);
        }}
        employee={qrEmployee}
        qrToken={qrEmployee?.qrToken}
      />
    </div>
  );
}
