import React, { useEffect, useState } from "react";
import { X, CalendarDays, Save, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  createLeaveType,
  updateLeaveType,
  clearLeaveTypeMessages,
} from "../../../StoreAndHooks/slices/EmpAndAttend/leaveTpyeSlice";

const initialForm = {
  name: "",
  description: "",
  isPaid: true,
  annualLimit: "",
  status: "active",
};

export default function LeaveTypeFormModal({
  isOpen,
  onClose,
  leaveType,
  onSuccess,
}) {
  const dispatch = useDispatch();
  const { actionLoading } = useSelector((state) => state.leaveType);
  const [form, setForm] = useState(initialForm);

  const isEdit = Boolean(leaveType?._id);

  useEffect(() => {
    if (!isOpen) return;

    setForm(
      leaveType
        ? {
            name: leaveType.name || "",
            description: leaveType.description || "",
            isPaid: leaveType.isPaid ?? true,
            annualLimit: leaveType.annualLimit ?? "",
            status: leaveType.status || "active",
          }
        : { ...initialForm },
    );

    dispatch(clearLeaveTypeMessages());
  }, [isOpen, leaveType, dispatch]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      annualLimit: form.annualLimit === "" ? null : Number(form.annualLimit),
    };

    if (!payload.name) return;

    const result = isEdit
      ? await dispatch(updateLeaveType({ id: leaveType._id, data: payload }))
      : await dispatch(createLeaveType(payload));

    const success =
      (isEdit && updateLeaveType.fulfilled.match(result)) ||
      (!isEdit && createLeaveType.fulfilled.match(result));

    if (success) {
      onSuccess?.();
      onClose();
    }
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/10";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-[2px] sm:items-center sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !actionLoading) onClose();
      }}
    >
      <div className="my-auto flex max-h-[calc(100dvh-24px)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-40px)]">
        <div className="flex shrink-0 items-center justify-between border-b border-[#D1FAE5] bg-[#F4FBF7] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#ECFDF5] p-2.5 text-[#16A34A]">
              <CalendarDays size={21} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">
                {isEdit ? "Update Leave Type" : "Add Leave Type"}
              </h2>
              <p className="text-xs text-slate-500">
                Configure employee leave policy
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Leave Type Name <span className="text-rose-500">*</span>
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Casual Leave"
                className={inputClass}
                required
                maxLength={80}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter leave type description..."
                rows={3}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Annual Leave Limit
                </label>
                <input
                  type="number"
                  name="annualLimit"
                  value={form.annualLimit}
                  onChange={handleChange}
                  placeholder="Unlimited"
                  min="0"
                  step="0.25"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-slate-400">
                  Leave empty for unlimited days
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#D1FAE5] bg-[#F4FBF7] p-3">
              <input
                type="checkbox"
                name="isPaid"
                checked={form.isPaid}
                onChange={handleChange}
                className="h-4 w-4 accent-[#16A34A]"
              />
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Paid Leave
                </p>
                <p className="text-xs text-slate-500">
                  Employee will receive salary during this leave
                </p>
              </div>
            </label>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 bg-white p-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={actionLoading}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={actionLoading}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {actionLoading ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {isEdit ? "Update Leave Type" : "Save Leave Type"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
