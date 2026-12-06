import React, { useEffect, useState } from "react";
import {
  X,
  CheckCircle2,
  XCircle,
  Ban,
  AlertCircle,
  Loader2,
  CalendarDays,
  UserRound,
  ClipboardCheck,
  Clock,
  FileText,
  Sparkles,
} from "lucide-react";

const actions = [
  {
    value: "approved",
    label: "Approve",
    description: "Approve this leave application",
    icon: CheckCircle2,
    active:
      "border-emerald-500 bg-gradient-to-r from-emerald-50 to-green-50/80 text-emerald-800 shadow-sm ring-4 ring-emerald-500/10",
    iconWrap: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200",
    dotColor: "border-emerald-600 bg-emerald-600",
  },
  {
    value: "rejected",
    label: "Reject",
    description: "Reject this leave application",
    icon: XCircle,
    active:
      "border-rose-500 bg-gradient-to-r from-rose-50 to-red-50/80 text-rose-800 shadow-sm ring-4 ring-rose-500/10",
    iconWrap: "bg-rose-100 text-rose-700 ring-1 ring-rose-200",
    dotColor: "border-rose-600 bg-rose-600",
  },
  {
    value: "cancelled",
    label: "Cancel",
    description: "Cancel this leave application",
    icon: Ban,
    active:
      "border-amber-500 bg-gradient-to-r from-amber-50 to-orange-50/80 text-amber-800 shadow-sm ring-4 ring-amber-500/10",
    iconWrap: "bg-amber-100 text-amber-700 ring-1 ring-amber-200",
    dotColor: "border-amber-600 bg-amber-600",
  },
];

export default function LeaveStatusModal({
  isOpen,
  leave,
  loading,
  onClose,
  onSubmit,
}) {
  const [status, setStatus] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (isOpen) {
      setStatus("");
      setReason("");
    }
  }, [isOpen, leave?._id]);

  if (!isOpen || !leave) return null;

  const reasonRequired = status === "rejected" || status === "cancelled";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!status) return;
    if (reasonRequired && !reason.trim()) return;

    try {
      await onSubmit({
        status,
        rejectionReason: status === "rejected" ? reason.trim() : "",
        cancellationReason: status === "cancelled" ? reason.trim() : "",
      });
    } catch (error) {
      console.error("MODAL SUBMIT ERROR:", error);
    }
  };

  const currentStatusBadge =
    leave.status === "approved"
      ? "bg-green-100 text-green-800 ring-green-300"
      : leave.status === "rejected"
        ? "bg-rose-50 text-rose-700 ring-rose-200"
        : leave.status === "cancelled"
          ? "bg-amber-50 text-amber-700 ring-amber-200"
          : "bg-emerald-50 text-emerald-700 ring-emerald-200";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-[0_24px_60px_rgba(6,78,59,0.22)] animate-in fade-in zoom-in-95 duration-200">
        {/* Graceful Green Gradient Header */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-5 py-3.5 text-white">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <ClipboardCheck className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight">
                    Manage Leave Status
                  </h2>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                    HR Approval
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-emerald-100">
                  Review application details and update approval status
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4">
            {/* Employee & Leave Summary Card */}
            <div className="rounded-xl border border-emerald-200/80 bg-gradient-to-b from-white to-emerald-50/40 p-3.5 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <Sparkles size={11} className="text-green-600" />
                  Applicant &amp; Leave Summary
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ring-1 ${currentStatusBadge}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {leave.status || "Pending"}
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-white p-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-green-100 text-emerald-700 ring-1 ring-emerald-200/80">
                  <UserRound size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-800">
                    {leave.employee?.name || "Unknown Employee"}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-emerald-700">
                    {leave.employee?.employeeId ||
                      leave.employee?.designation ||
                      "Employee"}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2">
                  <p className="text-[10px] font-medium text-slate-400">
                    Leave Type
                  </p>
                  <p className="mt-0.5 truncate text-xs font-bold text-slate-800">
                    {leave.leaveType?.name || "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2">
                  <p className="text-[10px] font-medium text-slate-400">
                    Total Duration
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <Clock size={12} className="text-emerald-600" />
                    {leave.totalLeaveDays ?? 0} days
                  </p>
                </div>

                <div className="col-span-2 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                    <CalendarDays size={14} className="text-green-600" />
                    Leave Period
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-slate-700">
                    {leave.startDate}{" "}
                    {leave.startDate !== leave.endDate && `— ${leave.endDate}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Selection Card */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Select Decision <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] text-slate-400">
                  Choose one action
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {actions.map((action) => {
                  const Icon = action.icon;
                  const selected = status === action.value;

                  return (
                    <button
                      key={action.value}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setStatus(action.value);
                        setReason("");
                      }}
                      className={`group flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all duration-200 ${
                        selected
                          ? action.active
                          : "border-slate-200/90 bg-slate-50/50 text-slate-700 hover:border-emerald-200 hover:bg-emerald-50/30"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${action.iconWrap}`}
                      >
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold">
                          {action.label} Leave
                        </p>
                        <p className="mt-0.5 text-[11px] opacity-75">
                          {action.description}
                        </p>
                      </div>

                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border-2 transition-all ${
                          selected
                            ? `${action.dotColor} shadow-[inset_0_0_0_3px_white]`
                            : "border-slate-300 bg-white"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reason Input Card */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                  <FileText size={13} className="text-emerald-600" />
                  {status === "rejected"
                    ? "Rejection Reason"
                    : status === "cancelled"
                      ? "Cancellation Reason"
                      : "Remarks / Reason"}
                </label>

                {reasonRequired ? (
                  <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600 ring-1 ring-rose-200">
                    Required *
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">
                    Only for Reject / Cancel
                  </span>
                )}
              </div>

              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={!reasonRequired || loading}
                placeholder={
                  status === "rejected"
                    ? "Enter clear reason for rejecting this leave..."
                    : status === "cancelled"
                      ? "Enter clear reason for cancelling this leave..."
                      : "Select Reject or Cancel above to enter a reason"
                }
                className="w-full resize-none rounded-xl border border-emerald-200/80 bg-emerald-50/30 px-3 py-2 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>

            {/* Live Action Confirmation Banner */}
            {status && (
              <div
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-[11px] font-medium animate-in fade-in slide-in-from-top-1 duration-200 ${
                  status === "approved"
                    ? "border-emerald-200 bg-emerald-50/90 text-emerald-800"
                    : status === "rejected"
                      ? "border-rose-200 bg-rose-50/90 text-rose-800"
                      : "border-amber-200 bg-amber-50/90 text-amber-800"
                }`}
              >
                <AlertCircle size={15} className="shrink-0" />
                <span>
                  {status === "approved"
                    ? "This leave application will be marked as Approved."
                    : status === "rejected"
                      ? "This leave application will be marked as Rejected."
                      : "This leave application will be marked as Cancelled."}
                </span>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Close
            </button>

            <button
              type="submit"
              disabled={
                loading || !status || (reasonRequired && !reason.trim())
              }
              className="inline-flex min-w-32 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <CheckCircle2 size={14} />
              )}
              Update Status
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
