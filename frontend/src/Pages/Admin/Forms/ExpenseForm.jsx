import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  CheckCircle,
  AlertCircle,
  X,
  Wallet,
  Paperclip,
  Loader2,
  Tag,
  Banknote,
  CalendarDays,
  CreditCard,
  FileText,
} from "lucide-react";

export default function ExpenseModal({
  isOpen,
  onClose,
  onSave,
  expenseData,
  loading = false,
  error: reduxError = null,
}) {
  const { categories = [] } = useSelector(
    (state) => state.categoriesExense || {},
  );

  const isEdit = Boolean(expenseData?._id);

  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [method, setMethod] = useState("Cash");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [existingAttachment, setExistingAttachment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setCategory(expenseData?.category?._id || expenseData?.category || "");
    setAmount(expenseData?.amount ?? "");
    setDate(
      expenseData?.date
        ? expenseData.date.split("T")[0]
        : new Date().toISOString().split("T")[0],
    );
    setMethod(expenseData?.method || "Cash");
    setDescription(expenseData?.description || "");
    setAttachment(null);
    setExistingAttachment(expenseData?.attachment || "");
    setError("");
  }, [expenseData, isOpen]);

  useEffect(() => {
    if (reduxError) setError(reduxError);
  }, [reduxError]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!category || !amount || Number(amount) <= 0 || !date) {
      setError("Please fill all required fields correctly.");
      return;
    }

    const formData = new FormData();
    formData.append("category", category);
    formData.append("amount", amount);
    formData.append("date", date);
    formData.append("method", method);
    formData.append("description", description);

    if (attachment) formData.append("attachment", attachment);

    await onSave(formData);
  };

  const fileName =
    attachment?.name ||
    existingAttachment.split(/[\\/]/).pop() ||
    "No file chosen";

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  const labelClass = "mb-1 block text-[11px] font-semibold text-slate-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Wallet size={16} className="text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold tracking-tight">
                  {isEdit ? "Update Expense" : "Add New Expense"}
                </h3>
                <p className="mt-0.5 truncate text-[10px] text-emerald-100">
                  {isEdit
                    ? "Edit your expense information"
                    : "Enter the details of your new expense"}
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

        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          {error && (
            <div className="mb-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                className="rounded-md p-0.5 text-rose-600 transition hover:bg-rose-100"
              >
                <X size={14} />
              </button>
            </div>
          )}

          <form id="expense-form" onSubmit={handleSubmit} className="space-y-3">
            <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Expense & Payment Details
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Required *
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Expense Category <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Tag
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <select
                      required
                      value={category}
                      disabled={loading}
                      onChange={(e) => setCategory(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Expense Amount <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Banknote
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      placeholder="Enter amount"
                      disabled={loading}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Expense Date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <CalendarDays
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="date"
                      required
                      disabled={loading}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Payment Method <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <CreditCard
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <select
                      value={method}
                      disabled={loading}
                      onChange={(e) => setMethod(e.target.value)}
                      className={inputClass}
                    >
                      <option value="Cash">Cash</option>
                      <option value="Bank">Bank Transfer</option>
                      <option value="Card">Card</option>
                      <option value="Online">Online</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
              <div>
                <label className={labelClass}>Description</label>
                <div className="relative">
                  <FileText
                    size={14}
                    className="pointer-events-none absolute left-3 top-2.5 text-emerald-600/80"
                  />
                  <textarea
                    rows={2}
                    placeholder="Enter expense description..."
                    disabled={loading}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Attachment</label>
                <label className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/40 px-3 py-2 text-xs font-medium text-emerald-800 transition hover:bg-emerald-50">
                  <Paperclip size={14} className="shrink-0 text-emerald-600" />
                  <span className="shrink-0 font-semibold">Choose File</span>
                  <input
                    type="file"
                    disabled={loading}
                    onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <span className="truncate text-[11px] text-slate-500">
                    {fileName}
                  </span>
                </label>
              </div>
            </div>
          </form>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-emerald-100 bg-white px-4 py-2.5">
          <p className="text-[10px] text-slate-400">* Required fields</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="expense-form"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle size={14} />
                  {isEdit ? "Update Expense" : "Save Expense"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
