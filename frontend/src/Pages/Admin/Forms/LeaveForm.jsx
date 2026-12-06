import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  CalendarDays,
  Save,
  Loader2,
  ClipboardList,
  Clock,
  FileText,
  AlertCircle,
} from "lucide-react";
import {
  createLeave,
  updateLeave,
  clearLeaveMessages,
} from "../../../StoreAndHooks/slices/EmpAndAttend/leaveSlice";

const initialForm = {
  employee: "",
  leaveType: "",
  startDate: "",
  endDate: "",
  startDuration: "full-day",
  endDuration: "full-day",
  reason: "",
};

const dateValue = (value) => {
  if (!value) return "";
  return String(value).slice(0, 10);
};

export default function LeaveFormModal({
  isOpen,
  onClose,
  leave,
  leaveTypes = [],
  onSuccess,
}) {
  const dispatch = useDispatch();
  const { actionLoading, error } = useSelector((state) => state.leave);
  const [form, setForm] = useState(initialForm);
  const isEdit = Boolean(leave?._id);

  const getEmployeeId = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      return user?.id || "";
    } catch {
      return "";
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const employeeId = getEmployeeId();

    setForm(
      leave
        ? {
            employee: leave.employee?._id || leave.employee || employeeId,
            leaveType: leave.leaveType?._id || leave.leaveType || "",
            startDate: dateValue(leave.startDate),
            endDate: dateValue(leave.endDate),
            startDuration: leave.startDuration || "full-day",
            endDuration: leave.endDuration || "full-day",
            reason: leave.reason || "",
          }
        : {
            ...initialForm,
            employee: employeeId,
          },
    );

    dispatch(clearLeaveMessages());
  }, [isOpen, leave, dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "startDate" && value > prev.endDate) {
        updated.endDate = value;
      }

      if (name === "startDate" && value === prev.endDate) {
        updated.endDuration = updated.startDuration;
      }

      if (name === "startDuration" && prev.startDate === prev.endDate) {
        updated.endDuration = value;
      }

      if (name === "endDate" && value === prev.startDate) {
        updated.endDuration = prev.startDuration;
      }

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const employeeId = getEmployeeId();

    if (!employeeId || !form.leaveType || !form.startDate || !form.endDate) {
      return;
    }

    if (form.endDate < form.startDate) return;

    const payload = {
      ...form,
      employee: employeeId,
      endDuration:
        form.startDate === form.endDate ? form.startDuration : form.endDuration,
    };

    const result = isEdit
      ? await dispatch(updateLeave({ id: leave._id, data: payload }))
      : await dispatch(createLeave(payload));

    if (
      (isEdit && updateLeave.fulfilled.match(result)) ||
      (!isEdit && createLeave.fulfilled.match(result))
    ) {
      onSuccess?.();
      onClose();
    }
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";

  const durationOptions = [
    { value: "full-day", label: "Full Day" },
    { value: "half-day", label: "Half Day" },
    { value: "quarter-day", label: "Quarter Day" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Green Gradient Header */}
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <CalendarDays className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight">
                    {isEdit ? "Update Leave Application" : "Apply for Leave"}
                  </h2>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                    {isEdit ? "Edit Mode" : "HR & Attendance"}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-emerald-100">
                  Enter leave application details and schedule duration.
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
            id="leave-application-form"
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Leave Category & Dates Card */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Leave Type &amp; Date Range
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Required *
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Leave Type <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <ClipboardList className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <select
                      name="leaveType"
                      value={form.leaveType}
                      onChange={handleChange}
                      disabled={actionLoading}
                      className={inputClass}
                      required
                    >
                      <option value="">Select Leave Type</option>
                      {leaveTypes
                        .filter((item) => item.status === "active")
                        .map((item) => (
                          <option key={item._id} value={item._id}>
                            {item.name} {item.isPaid ? "(Paid)" : "(Unpaid)"}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Start Date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      type="date"
                      name="startDate"
                      value={form.startDate}
                      onChange={handleChange}
                      disabled={actionLoading}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    End Date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      type="date"
                      name="endDate"
                      value={form.endDate}
                      min={form.startDate || undefined}
                      onChange={handleChange}
                      disabled={actionLoading}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Duration Settings Card */}
            <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/60 to-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Day Duration Breakdown
                </span>
                <span className="text-[10px] font-semibold text-emerald-700">
                  {form.startDate && form.startDate === form.endDate
                    ? "Single-Day Sync Active"
                    : "Multi-Day Schedule"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Start Duration
                  </label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <select
                      name="startDuration"
                      value={form.startDuration}
                      onChange={handleChange}
                      disabled={actionLoading}
                      className={inputClass}
                    >
                      {durationOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    End Duration
                  </label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <select
                      name="endDuration"
                      value={
                        form.startDate === form.endDate
                          ? form.startDuration
                          : form.endDuration
                      }
                      onChange={handleChange}
                      className={inputClass}
                      disabled={
                        actionLoading ||
                        !form.endDate ||
                        form.startDate === form.endDate
                      }
                    >
                      {durationOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Reason Card */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Application Reason
                </span>
                <span className="text-[10px] font-medium text-slate-400">
                  Required *
                </span>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                  Reason <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FileText className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-emerald-600/80" />
                  <textarea
                    name="reason"
                    value={form.reason}
                    onChange={handleChange}
                    rows={3}
                    disabled={actionLoading}
                    placeholder="Enter reason for leave..."
                    className={`${inputClass} resize-none`}
                    required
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
            form="leave-application-form"
            disabled={actionLoading || !form.employee}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {actionLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {isEdit ? "Update Application" : "Submit Application"}
          </button>
        </div>
      </div>
    </div>
  );
}
