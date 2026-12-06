import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  CalendarDays,
  Users,
  Clock,
  CheckCircle,
  Eye,
  Pencil,
  RefreshCw,
  LogIn,
} from "lucide-react";
import { getAttendances } from "../../../StoreAndHooks/slices/EmpAndAttend/attendSlice";
import Pagination from "../../../components/Pagination";
import AttendanceModal from "../viewModals/AttendModal";
import EmployeeAttendanceModal from "../viewModals/EmpAttendModal";

const statuses = [
  "all",
  "not-marked",
  "present",
  "half-day",
  "quarter-day",
  "absent",
  "leave",
  "pending",
  "holiday",
  "off-day",
];

const statusColors = {
  "not-marked": "bg-slate-100 text-slate-600",
  present: "bg-green-100 text-green-700",
  "half-day": "bg-amber-100 text-amber-700",
  "quarter-day": "bg-orange-100 text-orange-700",
  absent: "bg-rose-100 text-rose-700",
  leave: "bg-blue-100 text-blue-700",
  pending: "bg-slate-100 text-slate-600",
  holiday: "bg-purple-100 text-purple-700",
  "off-day": "bg-indigo-100 text-indigo-700",
};

const formatTime = (value) =>
  value
    ? new Date(value).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Karachi",
      })
    : "--";

const formatDate = (value) =>
  value
    ? new Date(`${value}T00:00:00+05:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Karachi",
      })
    : "--";

export default function AttendanceList() {
  const dispatch = useDispatch();

  const {
    attendances = [],
    pagination = {},
    loading,
  } = useSelector((state) => state.attendance);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [selectedAttendance, setSelectedAttendance] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showEmployee, setShowEmployee] = useState(false);

  const limit = 10;

  const fetchAttendances = useCallback(() => {
    const params = { page, limit };

    if (search.trim()) params.search = search.trim();
    if (status !== "all") params.status = status;
    if (date) params.date = date;

    dispatch(getAttendances(params));
  }, [dispatch, page, search, status, date]);

  useEffect(() => {
    fetchAttendances();
  }, [fetchAttendances]);

  const openEmployee = (employee) => {
    if (!employee?._id) return;
    setSelectedEmployee(employee);
    setShowEmployee(true);
  };

  const total = pagination?.totalAttendances ?? pagination?.total ?? 0;
  const totalPages = pagination?.totalPages || 1;
  const currentPage = pagination?.currentPage || page;
  const startIndex = total ? (currentPage - 1) * limit + 1 : 0;

  const stats = [
    {
      label: "Total Employees",
      value: total,
      icon: Users,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Present",
      value: attendances.filter((a) => a.status === "present").length,
      icon: CheckCircle,
      color: "text-green-600 bg-green-50",
    },
    {
      label: "Pending / Not Marked",
      value: attendances.filter((a) =>
        ["pending", "not-marked"].includes(a.status),
      ).length,
      icon: Clock,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Attendance Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage employee attendance and working hours
          </p>
        </div>

        <button
          onClick={fetchAttendances}
          className="flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-800">
                    {item.value}
                  </h3>
                </div>
                <div className={`rounded-lg p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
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
              placeholder="Search employee..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="relative">
            <CalendarDays
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item === "all"
                  ? "All Statuses"
                  : item
                      .replace("-", " ")
                      .replace(/\b\w/g, (c) => c.toUpperCase())}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">Check In</th>
                <th className="px-4 py-3">Check Out</th>
                <th className="px-4 py-3">Working Hours</th>
                <th className="px-4 py-3">Late</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-500">
                    Loading attendance...
                  </td>
                </tr>
              ) : attendances.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-500">
                    No employees or attendance records found
                  </td>
                </tr>
              ) : (
                attendances.map((item) => (
                  <tr
                    key={item._id || item.employee?._id}
                    className="hover:bg-emerald-50/40"
                  >
                    <td className="px-4 py-3">
                      <button
                        onClick={() => openEmployee(item.employee)}
                        className="flex items-center gap-3 text-left"
                      >
                        <img
                          src={
                            item.employee?.profileImage ||
                            "https://placehold.co/40x40?text=E"
                          }
                          className="h-9 w-9 rounded-full object-cover"
                          alt=""
                        />
                        <div>
                          <p className="font-semibold text-slate-800">
                            {item.employee?.name || "Unknown"}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.employee?.employeeId || "--"}
                          </p>
                        </div>
                      </button>
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(item.dateKey)}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {item.shiftSnapshot?.name || item.shift?.name || "--"}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {formatTime(item.checkIn)}
                    </td>

                    <td className="px-4 py-3 text-slate-600">
                      {formatTime(item.checkOut)}
                    </td>

                    <td className="px-4 py-3 font-medium text-slate-700">
                      {item.workingMinutes
                        ? `${Math.floor(item.workingMinutes / 60)}h ${
                            item.workingMinutes % 60
                          }m`
                        : "--"}
                    </td>

                    <td className="px-4 py-3">
                      {item.isLate ? (
                        <span className="text-rose-600">
                          {item.lateMinutes} min
                        </span>
                      ) : (
                        <span className="text-slate-400">No</span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          statusColors[item.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.status?.replace("-", " ") || "--"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {item.status === "not-marked" ? (
                          <button
                            onClick={() => openEmployee(item.employee)}
                            title="Check in employee"
                            className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <LogIn size={15} />
                            Check In
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => openEmployee(item.employee)}
                              title="Employee history"
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedAttendance(item);
                                setShowEdit(true);
                              }}
                              title="Edit attendance"
                              className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                            >
                              <Pencil size={16} />
                            </button>
                          </>
                        )}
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
            totalItems={total}
            startIndex={startIndex}
            currentItemsCount={attendances.length}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      </div>

      <AttendanceModal
        isOpen={showEdit}
        attendance={selectedAttendance}
        onClose={() => {
          setShowEdit(false);
          setSelectedAttendance(null);
        }}
        onSuccess={fetchAttendances}
      />

      <EmployeeAttendanceModal
        isOpen={showEmployee}
        employee={selectedEmployee}
        onClose={() => {
          setShowEmployee(false);
          setSelectedEmployee(null);
          fetchAttendances();
        }}
      />
    </div>
  );
}
