import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Clock,
  Save,
  LogIn,
  LogOut,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  StickyNote,
  Calendar,
  UserCheck,
  Loader2,
} from "lucide-react";
import {
  updateAttendance,
  clearAttendanceMessages,
} from "../../../StoreAndHooks/slices/EmpAndAttend/attendSlice";

const statuses = [
  "present",
  "half-day",
  "quarter-day",
  "absent",
  "leave",
  "pending",
  "holiday",
  "off-day",
];

const toLocalInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export default function AttendanceModal({
  isOpen,
  attendance,
  onClose,
  onSuccess,
}) {
  const dispatch = useDispatch();
  const { actionLoading } = useSelector((state) => state.attendance);

  const [form, setForm] = useState({
    checkIn: "",
    checkOut: "",
    status: "present",
    lateReason: "",
    manualReason: "",
    notes: "",
  });

  useEffect(() => {
    if (isOpen && attendance) {
      setForm({
        checkIn: toLocalInput(attendance.checkIn),
        checkOut: toLocalInput(attendance.checkOut),
        status: attendance.status || "present",
        lateReason: attendance.lateReason || "",
        manualReason: attendance.manualReason || "",
        notes: attendance.notes || "",
      });
      dispatch(clearAttendanceMessages());
    }
  }, [isOpen, attendance, dispatch]);

  if (!isOpen || !attendance) return null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.manualReason.trim()) {
      return;
    }

    const data = {
      checkIn: form.checkIn ? new Date(form.checkIn).toISOString() : null,
      checkOut: form.checkOut ? new Date(form.checkOut).toISOString() : null,
      status: form.status,
      lateReason: form.lateReason,
      manualReason: form.manualReason,
      notes: form.notes,
    };

    const result = await dispatch(
      updateAttendance({ id: attendance._id, data }),
    );

    if (updateAttendance.fulfilled.match(result)) {
      onSuccess?.();
      onClose();
    }
  };

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2.5 pl-9 pr-3 text-xs font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Emerald Gradient Header */}
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <UserCheck className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight">
                    Edit Attendance
                  </h2>
                  {attendance.dateKey && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                      <Calendar className="h-2.5 w-2.5" />
                      {attendance.dateKey}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-emerald-100">
                  {attendance.employee?.name || "Staff Member"} · Attendance
                  Override &amp; Audit Log
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={actionLoading}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 text-xs">
          <form
            id="attendance-edit-form"
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            {/* Shift Timings Card */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <Clock className="h-3 w-3 text-green-600" />
                  Shift Timings
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Check-In / Out
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Check In
                  </label>
                  <div className="relative">
                    <LogIn className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      type="datetime-local"
                      name="checkIn"
                      disabled={actionLoading}
                      value={form.checkIn}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Check Out
                  </label>
                  <div className="relative">
                    <LogOut className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      type="datetime-local"
                      name="checkOut"
                      disabled={actionLoading}
                      value={form.checkOut}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Attendance Status Card */}
            <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/60 to-white p-3.5 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                  Attendance Status
                </span>
                <span className="rounded-full bg-green-100/80 px-2 py-0.5 text-[10px] font-semibold capitalize text-green-800">
                  {form.status.replace("-", " ")}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {statuses.map((status) => {
                  const isSelected = form.status === status;
                  const label = status
                    .replace("-", " ")
                    .replace(/\b\w/g, (c) => c.toUpperCase());

                  return (
                    <button
                      key={status}
                      type="button"
                      disabled={actionLoading}
                      onClick={() => setForm((prev) => ({ ...prev, status }))}
                      className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition-all ${
                        isSelected
                          ? "border-green-600 bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm"
                          : "border-emerald-100 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-800"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reasons & Audit Notes Card */}
            <div className="space-y-3 rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Reasons &amp; Remarks
                </span>
                <span className="text-[10px] text-slate-400">Audit Trail</span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Late Reason
                  </label>
                  <div className="relative">
                    <AlertCircle className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600/80" />
                    <input
                      name="lateReason"
                      disabled={actionLoading}
                      value={form.lateReason}
                      onChange={handleChange}
                      placeholder="Enter late reason"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Manual Correction Reason{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FileEdit className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      name="manualReason"
                      disabled={actionLoading}
                      value={form.manualReason}
                      onChange={handleChange}
                      placeholder="Why are you changing this attendance?"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                  Notes
                </label>
                <div className="relative">
                  <StickyNote className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 text-emerald-600/80" />
                  <textarea
                    name="notes"
                    disabled={actionLoading}
                    value={form.notes}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Additional notes..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="attendance-edit-form"
            disabled={actionLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {actionLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {actionLoading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
