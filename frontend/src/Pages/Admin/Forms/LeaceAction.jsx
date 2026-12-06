import React, { useEffect, useState } from "react";
import {
  X,
  CalendarDays,
  FileText,
  XCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const formatDate = (date) => {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusBadge = (status = "") => {
  const normalized = status.toLowerCase();
  if (normalized === "approved") {
    return "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-600/20";
  }
  if (normalized === "rejected") {
    return "bg-rose-100 text-rose-700 ring-1 ring-rose-600/20";
  }
  return "bg-amber-100 text-amber-800 ring-1 ring-amber-600/20";
};

export default function LeaveActionModal({
  isOpen,
  mode,
  leave,
  loading,
  onClose,
  onReject,
}) {
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    if (isOpen) setRejectionReason("");
  }, [isOpen, leave]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onClose]);

  if (!isOpen || !leave) return null;

  const isReject = mode === "reject";
  const employee = leave.employee || {};
  const leaveType = leave.leaveType || {};

  const initials = (employee.name || "EM")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleReject = (e) => {
    e.preventDefault();
    if (!rejectionReason.trim() || loading) return;
    onReject(rejectionReason.trim());
  };

  const metaItems = [
    ["Employee ID", employee.employeeId || "—"],
    ["Designation", employee.designation || "—"],
    ["Leave Type", leaveType.name || "—"],
    ["Billing", leaveType.isPaid ? "Paid Leave" : "Unpaid Leave"],
    [
      "From – To",
      `${formatDate(leave.startDate)} – ${formatDate(leave.endDate)}`,
    ],
    [
      "Duration",
      `${leave.totalLeaveDays ?? 0}d (${leave.startDuration || "Full"} / ${
        leave.endDuration || "Full"
      })`,
    ],
    ["Applied On", formatDate(leave.createdAt)],
  ];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-emerald-950/40 p-3 sm:p-4 backdrop-blur-[3px]"
      onClick={() => !loading && onClose?.()}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-2xl shadow-emerald-950/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Bar */}
        <div className="h-1 w-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400" />

        {/* Fixed Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-emerald-100 bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-white px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                isReject
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-emerald-200 bg-emerald-100/80 text-emerald-700"
              }`}
            >
              {isReject ? <XCircle size={18} /> : <CalendarDays size={18} />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                  {isReject
                    ? "Reject Leave Request"
                    : "Leave Application Details"}
                </h2>
                {!isReject && leave.status && (
                  <span
                    className={`hidden rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide sm:inline-block ${getStatusBadge(
                      leave.status,
                    )}`}
                  >
                    {leave.status}
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-emerald-800/70">
                {isReject
                  ? "Add a clear reason before declining this request"
                  : "Shift schedule, leave type & approval summary"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="ml-2 rounded-lg p-1.5 text-slate-400 transition hover:bg-emerald-100/70 hover:text-emerald-900 disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        {isReject ? (
          <form
            id="reject-leave-form"
            onSubmit={handleReject}
            className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5 sm:px-5"
          >
            {/* Compact Summary Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/50 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {employee.profileImage ? (
                  <img
                    src={employee.profileImage}
                    alt={employee.name || "Employee"}
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-emerald-200"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {employee.name || "Employee"}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {leaveType.name || "Leave"} · {formatDate(leave.startDate)}{" "}
                    – {formatDate(leave.endDate)}
                  </p>
                </div>
              </div>

              <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                {leave.totalLeaveDays ?? 0}{" "}
                {(leave.totalLeaveDays ?? 0) === 1 ? "day" : "days"}
              </span>
            </div>

            {/* Rejection Reason Input */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="rejection-reason"
                  className="text-xs font-semibold uppercase tracking-wide text-slate-700"
                >
                  Rejection Reason <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] text-slate-400">
                  {rejectionReason.trim().length} chars
                </span>
              </div>
              <textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
                required
                placeholder="Write a brief, clear reason for rejecting this leave..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-emerald-500/15"
              />
            </div>
          </form>
        ) : (
          <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5 sm:px-5">
            {/* Employee Header Card */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 to-teal-50/40 p-3">
              <div className="flex items-center gap-3 min-w-0">
                {employee.profileImage ? (
                  <img
                    src={employee.profileImage}
                    alt={employee.name || "Employee"}
                    className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-emerald-300/70"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 text-xs font-bold text-white shadow-sm">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {employee.name || "Unknown Employee"}
                  </p>
                  <p className="truncate text-xs text-emerald-900/70">
                    {employee.designation || "Staff Member"}
                    {employee.employeeId ? ` · ID: ${employee.employeeId}` : ""}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${getStatusBadge(
                  leave.status,
                )}`}
              >
                {leave.status || "Pending"}
              </span>
            </div>

            {/* Compact Info Grid */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {metaItems.map(([label, value], idx) => (
                <div
                  key={label}
                  className={`rounded-xl border border-emerald-100 bg-white px-3 py-2 transition hover:border-emerald-200 ${
                    idx === metaItems.length - 1 ? "sm:col-span-2" : ""
                  }`}
                >
                  <p className="text-[11px] font-medium text-slate-400">
                    {label}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-800 sm:text-[13px]">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {/* Leave Reason */}
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/35 px-3.5 py-2.5">
              <div className="mb-1 flex items-center gap-1.5 text-emerald-800">
                <FileText size={14} className="text-emerald-600" />
                <span className="text-[11px] font-semibold uppercase tracking-wide">
                  Leave Reason
                </span>
              </div>
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700 sm:text-sm">
                {leave.reason || "No reason provided"}
              </p>
            </div>

            {/* Rejection Reason (if present) */}
            {leave.rejectionReason && (
              <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700">
                  Rejection Reason
                </p>
                <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-rose-950 sm:text-sm">
                  {leave.rejectionReason}
                </p>
              </div>
            )}

            {/* Approval Info (if present) */}
            {leave.approvedBy && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck
                    size={16}
                    className="shrink-0 text-emerald-600"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
                      Approved By
                    </p>
                    <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                      {leave.approvedBy.name || "Administrator"}
                    </p>
                  </div>
                </div>
                {leave.approvedAt && (
                  <span className="shrink-0 text-xs text-emerald-800/75">
                    {formatDate(leave.approvedAt)}
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Fixed Footer */}
        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-emerald-100 bg-emerald-50/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:px-5">
          {isReject ? (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="reject-leave-form"
                disabled={loading || !rejectionReason.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-rose-600/20 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm"
              >
                {loading && <Loader2 size={15} className="animate-spin" />}
                Reject Application
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/25 transition hover:from-emerald-700 hover:to-teal-700 sm:w-auto sm:text-sm"
            >
              <Sparkles size={14} className="opacity-90" />
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
