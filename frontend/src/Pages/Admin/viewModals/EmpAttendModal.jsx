import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Clock,
  CalendarDays,
  LogIn,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserCheck,
  Briefcase,
  Timer,
  FileText,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  BarChart3,
} from "lucide-react";
import {
  getAttendances,
  getAttendanceById,
  getEmployeeAttendanceReport,
  checkIn,
  checkOut,
  clearAttendanceMessages,
  clearSelectedAttendance,
} from "../../../StoreAndHooks/slices/EmpAndAttend/attendSlice";

const statusColors = {
  present: "bg-green-100 text-green-800 ring-1 ring-green-300",
  "half-day": "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  "quarter-day": "bg-orange-50 text-orange-700 ring-1 ring-orange-200",
  absent: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  leave: "bg-teal-50 text-teal-700 ring-1 ring-teal-200",
  pending: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  holiday: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  "off-day": "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200",
};

const periods = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this-week", label: "This Week" },
  { value: "last-week", label: "Last Week" },
  { value: "last-7-days", label: "Last 7 Days" },
  { value: "this-month", label: "This Month" },
  { value: "last-month", label: "Last Month" },
  { value: "last-15-days", label: "Last 15 Days" },
  { value: "last-30-days", label: "Last 30 Days" },
  { value: "last-60-days", label: "Last 60 Days" },
  { value: "last-90-days", label: "Last 90 Days" },
  { value: "last-6-months", label: "Last 6 Months" },
  { value: "last-1-year", label: "Last 1 Year" },
  { value: "all", label: "All Records" },
];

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

const getToday = () =>
  new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Karachi",
  });

const getEmployeeId = (item) =>
  typeof item?.employee === "object" ? item.employee?._id : item?.employee;

const formatMinutes = (minutes = 0) => {
  if (!minutes) return "--";

  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};

export default function EmployeeAttendanceModal({
  isOpen,
  employee,
  onClose,
  defaultPeriod = "last-30-days",
}) {
  const dispatch = useDispatch();

  const {
    attendances = [],
    attendance,
    actionLoading,
    reportLoading,
    employeeAttendanceReport,
    error,
    success,
  } = useSelector((state) => state.attendance);

  const [lateReason, setLateReason] = useState("");
  const [notes, setNotes] = useState("");
  const [page, setPage] = useState(1);
  const [selectedPeriod, setSelectedPeriod] = useState(
    defaultPeriod || "last-30-days",
  );

  const limit = 10;
  const today = getToday();
  const employeeId = employee?._id;

  const todayAttendance =
    attendance &&
    attendance.dateKey === today &&
    String(getEmployeeId(attendance)) === String(employeeId)
      ? attendance
      : null;

  const hasCheckedIn = Boolean(todayAttendance?.checkIn);
  const hasCheckedOut = Boolean(todayAttendance?.checkOut);

  const historyRecords = employeeAttendanceReport?.attendances || [];

  const summary = employeeAttendanceReport?.summary || {};
  const pagination = employeeAttendanceReport?.pagination || {};
  const total = pagination.totalRecords || 0;
  const totalPages = pagination.totalPages || 1;

  const fetchTodayAttendance = useCallback(async () => {
    if (!employeeId) return;

    try {
      const result = await dispatch(
        getAttendances({
          employee: employeeId,
          date: today,
          page: 1,
          limit: 100,
        }),
      ).unwrap();

      const records = result.data || [];

      const todayRecord = records.find(
        (item) =>
          item.dateKey === today &&
          String(getEmployeeId(item)) === String(employeeId),
      );

      if (todayRecord?._id) {
        await dispatch(getAttendanceById(todayRecord._id));
      } else {
        dispatch(clearSelectedAttendance());
      }
    } catch {
      dispatch(clearSelectedAttendance());
    }
  }, [dispatch, employeeId, today]);

  const fetchHistory = useCallback(
    (currentPage = 1, currentPeriod = selectedPeriod) => {
      if (!employeeId) return;

      return dispatch(
        getEmployeeAttendanceReport({
          employeeId,
          params: {
            period: currentPeriod,
            page: currentPage,
            limit,
          },
        }),
      );
    },
    [dispatch, employeeId, selectedPeriod],
  );

  useEffect(() => {
    if (!isOpen || !employeeId) return;

    setPage(1);
    setLateReason("");
    setNotes("");
    setSelectedPeriod(defaultPeriod || "last-30-days");

    dispatch(clearAttendanceMessages());
    dispatch(clearSelectedAttendance());
  }, [isOpen, employeeId, dispatch, defaultPeriod]);

  useEffect(() => {
    if (!isOpen || !employeeId) return;

    fetchTodayAttendance();
  }, [isOpen, employeeId, fetchTodayAttendance]);

  useEffect(() => {
    if (!isOpen || !employeeId) return;

    fetchHistory(page, selectedPeriod);
  }, [isOpen, employeeId, page, selectedPeriod, fetchHistory]);

  if (!isOpen || !employee) return null;

  const handleCheckIn = async () => {
    if (actionLoading || hasCheckedIn) return;

    const result = await dispatch(
      checkIn({
        employeeId,
        lateReason,
        notes,
      }),
    );

    if (checkIn.fulfilled.match(result)) {
      setLateReason("");
      setNotes("");

      await fetchTodayAttendance();
      fetchHistory(page, selectedPeriod);
    }
  };

  const handleCheckOut = async () => {
    if (actionLoading || !hasCheckedIn || hasCheckedOut) return;

    const result = await dispatch(
      checkOut({
        employeeId,
      }),
    );

    if (checkOut.fulfilled.match(result)) {
      await fetchTodayAttendance();
      fetchHistory(page, selectedPeriod);
    }
  };

  const handlePeriodChange = (value) => {
    setSelectedPeriod(value);
    setPage(1);
  };

  const handleRefresh = () => {
    fetchTodayAttendance();
    fetchHistory(page, selectedPeriod);
  };

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2.5 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  const statCards = [
    {
      label: "Present",
      value: summary.present || 0,
      color: "bg-green-50 text-green-700",
    },
    {
      label: "Absent",
      value: summary.absent || 0,
      color: "bg-rose-50 text-rose-700",
    },
    {
      label: "Half Day",
      value: summary.halfDay || 0,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Quarter Day",
      value: summary.quarterDay || 0,
      color: "bg-orange-50 text-orange-700",
    },
    {
      label: "Leaves",
      value: summary.leave || 0,
      color: "bg-teal-50 text-teal-700",
    },
    {
      label: "Late Days",
      value: summary.lateDays || 0,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl">
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-5 py-4 text-white">
          <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="relative shrink-0">
                <img
                  src={
                    employee.profileImage || "https://placehold.co/48x48?text=E"
                  }
                  alt={employee.name}
                  className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white/40 shadow-md"
                />

                <span
                  className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full ring-2 ring-emerald-600 ${
                    employee.status === "active"
                      ? "bg-green-300"
                      : "bg-rose-400"
                  }`}
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-base font-bold tracking-tight sm:text-lg">
                    {employee.name}
                  </h2>

                  {employee.employeeId && (
                    <span className="rounded-lg bg-white/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-50 ring-1 ring-white/25">
                      {employee.employeeId}
                    </span>
                  )}

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      employee.status === "active"
                        ? "bg-white/20 text-white ring-1 ring-white/30"
                        : "bg-rose-500/80 text-white"
                    }`}
                  >
                    {employee.status || "Staff"}
                  </span>
                </div>

                <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-emerald-100">
                  <Briefcase className="h-3.5 w-3.5 shrink-0" />
                  <span>{employee.designation || "Pharmacy Staff"}</span>
                  <span className="text-emerald-200/70">•</span>
                  <span>Shift & Attendance Console</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/10 p-2 text-white/85 transition hover:bg-white/20 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Today's Attendance */}
          <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/70 to-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-green-600 to-emerald-600 text-white shadow-sm">
                  <Clock size={18} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-800">
                      Today's Attendance
                    </h3>

                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100/90 px-2.5 py-0.5 text-[10px] font-bold text-green-800">
                      <Sparkles className="h-2.5 w-2.5 text-green-600" />
                      Live Duty Status
                    </span>
                  </div>

                  <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <CalendarDays className="h-3 w-3 text-emerald-600" />
                    {today} (PKT)
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold capitalize ${
                  todayAttendance?.status
                    ? statusColors[todayAttendance.status] ||
                      "bg-slate-100 text-slate-600"
                    : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasCheckedIn ? "animate-pulse bg-green-600" : "bg-amber-500"
                  }`}
                />
                {todayAttendance?.status?.replace("-", " ") || "Not Checked In"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Check In
                  </p>
                  <LogIn className="h-3.5 w-3.5 text-emerald-600" />
                </div>

                <p className="mt-1.5 text-base font-bold text-slate-800">
                  {formatTime(todayAttendance?.checkIn)}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Check Out
                  </p>
                  <LogOut className="h-3.5 w-3.5 text-rose-500" />
                </div>

                <p className="mt-1.5 text-base font-bold text-slate-800">
                  {formatTime(todayAttendance?.checkOut)}
                </p>
              </div>

              <div className="col-span-2 rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm sm:col-span-1">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Current Status
                  </p>
                  <UserCheck className="h-3.5 w-3.5 text-teal-600" />
                </div>

                <p className="mt-1.5 text-base font-bold capitalize text-emerald-700">
                  {hasCheckedOut
                    ? "Completed"
                    : hasCheckedIn
                      ? "On Duty"
                      : "Not Checked In"}
                </p>
              </div>
            </div>

            {!hasCheckedIn && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="relative">
                  <Timer className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />

                  <input
                    value={lateReason}
                    onChange={(e) => setLateReason(e.target.value)}
                    placeholder="Late reason (optional)"
                    className={inputClass}
                  />
                </div>

                <div className="relative">
                  <FileText className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />

                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Shift notes (optional)"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100/80 pt-3.5">
              <div className="flex flex-wrap items-center gap-3">
                {!hasCheckedIn ? (
                  <button
                    onClick={handleCheckIn}
                    disabled={actionLoading || employee.status !== "active"}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:from-green-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLoading ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <LogIn size={15} />
                    )}
                    {actionLoading ? "Processing..." : "Check In Now"}
                  </button>
                ) : !hasCheckedOut ? (
                  <button
                    onClick={handleCheckOut}
                    disabled={actionLoading}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:from-rose-700 hover:to-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLoading ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <LogOut size={15} />
                    )}
                    {actionLoading ? "Processing..." : "Check Out Now"}
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
                    <CheckCircle2 size={16} className="text-green-600" />
                    Today's attendance is completed.
                  </div>
                )}
              </div>

              {employee.status !== "active" && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-600">
                  <AlertCircle size={13} />
                  Inactive employees cannot check in.
                </span>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
              >
                <CheckCircle2 size={15} className="shrink-0" />
                <span>{success}</span>
              </div>
            )}
          </div>

          {/* Attendance History */}
          <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100/80 bg-gradient-to-r from-emerald-50/50 to-white px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <BarChart3 size={18} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Attendance History
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {total} total records
                  </p>
                </div>
              </div>

              <button
                onClick={handleRefresh}
                disabled={reportLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={reportLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="space-y-4 p-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {statCards.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-100 bg-white p-3"
                  >
                    <p className="text-[10px] font-medium text-slate-500">
                      {item.label}
                    </p>
                    <p
                      className={`mt-1 inline-flex rounded-lg px-2.5 py-1 text-lg font-bold ${item.color}`}
                    >
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                  <p className="text-[11px] font-medium text-slate-500">
                    Total Attendance Days
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-800">
                    {summary.totalDays || 0}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                  <p className="text-[11px] font-medium text-slate-500">
                    Total Working Hours
                  </p>
                  <p className="mt-1 text-xl font-bold text-emerald-700">
                    {formatMinutes(summary.totalWorkingMinutes)}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                  <p className="text-[11px] font-medium text-slate-500">
                    Selected Period
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {periods.find((item) => item.value === selectedPeriod)
                      ?.label || selectedPeriod}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">
                    Employee Attendance Records
                  </h4>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    View weekly, monthly and previous attendance
                  </p>
                </div>

                <select
                  value={selectedPeriod}
                  onChange={(e) => handlePeriodChange(e.target.value)}
                  className="min-w-40 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  {periods.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-emerald-100">
                <table className="w-full whitespace-nowrap text-left text-xs">
                  <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Shift</th>
                      <th className="px-4 py-3">Check In</th>
                      <th className="px-4 py-3">Check Out</th>
                      <th className="px-4 py-3">Working Hours</th>
                      <th className="px-4 py-3">Late</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-emerald-50">
                    {reportLoading ? (
                      <tr>
                        <td
                          colSpan="7"
                          className="py-10 text-center text-slate-500"
                        >
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                            <span className="font-medium">
                              Loading attendance history...
                            </span>
                          </div>
                        </td>
                      </tr>
                    ) : historyRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan="7"
                          className="py-10 text-center text-slate-400"
                        >
                          No attendance history found for this employee
                        </td>
                      </tr>
                    ) : (
                      historyRecords.map((item) => (
                        <tr
                          key={item._id}
                          className="transition-colors hover:bg-emerald-50/40"
                        >
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {formatDate(item.dateKey)}
                          </td>

                          <td className="px-4 py-3 text-slate-600">
                            {item.shiftSnapshot?.name ||
                              item.shift?.name ||
                              "--"}
                          </td>

                          <td className="px-4 py-3 font-medium text-slate-700">
                            {formatTime(item.checkIn)}
                          </td>

                          <td className="px-4 py-3 font-medium text-slate-700">
                            {formatTime(item.checkOut)}
                          </td>

                          <td className="px-4 py-3 font-semibold text-emerald-700">
                            {formatMinutes(item.workingMinutes)}
                          </td>

                          <td className="px-4 py-3">
                            {item.isLate ? (
                              <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600 ring-1 ring-rose-200">
                                {item.lateMinutes} min
                              </span>
                            ) : (
                              <span className="text-slate-400">--</span>
                            )}
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
                                statusColors[item.status] ||
                                "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                              }`}
                            >
                              {item.status?.replace("-", " ") || "--"}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-emerald-100/80 bg-emerald-50/30 px-2 py-3">
                  <button
                    disabled={page <= 1 || reportLoading}
                    onClick={() => setPage((prev) => prev - 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                    Previous
                  </button>

                  <span className="text-xs font-semibold text-slate-600">
                    Page <span className="text-emerald-700">{page}</span> of{" "}
                    {totalPages}
                  </span>

                  <button
                    disabled={page >= totalPages || reportLoading}
                    onClick={() => setPage((prev) => prev + 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
