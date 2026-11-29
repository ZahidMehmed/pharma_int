import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Wallet,
  Building2,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CreditCard,
  FileText,
  StickyNote,
  AlertCircle,
  Loader2,
  Save,
} from "lucide-react";
import { getSupplierList } from "../../../StoreAndHooks/slices/supplierSlice";

export default function PaymentModal({
  isOpen,
  onClose,
  onSave,
  addPartyPayment,
  paymentData,
}) {
  const dispatch = useDispatch();
  const { suppliers = [] } = useSelector((state) => state.suppliers || {});

  const [partyId, setPartyId] = useState("");
  const [direction, setDirection] = useState("pay");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [method, setMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      dispatch(getSupplierList({ status: "active" }));
      setError("");
    }
  }, [isOpen, dispatch]);

  useEffect(() => {
    if (!isOpen) return;

    setPartyId(paymentData?.partyId || "");
    setDirection(paymentData?.paymentType === "receive" ? "receive" : "pay");
    setAmount(paymentData?.amount || "");
    setDate(
      paymentData?.paymentDate
        ? new Date(paymentData.paymentDate).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
    );
    setMethod(paymentData?.paymentMethod || "cash");
    setReference(paymentData?.ref || "");
    setNotes(paymentData?.notes || "");
    setError("");
  }, [isOpen, paymentData]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!partyId || !amount || Number(amount) <= 0) {
      setError("Please select a supplier and enter a valid amount.");
      return;
    }

    if (!addPartyPayment) {
      setError("Payment API is not connected.");
      return;
    }

    const data = {
      partyType: "supplier",
      partyId,
      paymentType: direction,
      amount: Number(amount),
      paymentMethod: method,
      paymentDate: date,
      ref: reference.trim(),
      notes: notes.trim(),
    };

    try {
      setSaving(true);
      await dispatch(addPartyPayment(data)).unwrap();
      onSave();
    } catch (err) {
      setError(
        typeof err === "string"
          ? err
          : err?.message || "Payment could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Green Pharmacy Header */}
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Wallet className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight">
                    Record Supplier Payment
                  </h2>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                    Supplier Ledger
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-emerald-100">
                  Record distributor payouts, return refunds, and payment
                  vouchers.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 text-xs">
          <form
            id="record-payment-form"
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            {/* Supplier & Direction Card */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Supplier &amp; Transaction Type
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Supplier Only
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Supplier <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <select
                      required
                      disabled={saving}
                      value={partyId}
                      onChange={(e) => setPartyId(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select supplier</option>
                      {suppliers.map((item) => (
                        <option key={item._id} value={item._id}>
                          {item.company_name || item.name || "Unnamed Supplier"}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Direction <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-1">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setDirection("pay")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold transition ${
                        direction === "pay"
                          ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm"
                          : "text-slate-600 hover:bg-white/70 hover:text-emerald-800"
                      }`}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      Paid Out
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setDirection("receive")}
                      className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-semibold transition ${
                        direction === "receive"
                          ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm"
                          : "text-slate-600 hover:bg-white/70 hover:text-emerald-800"
                      }`}
                    >
                      <ArrowDownLeft className="h-3.5 w-3.5" />
                      Refund In
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Amount, Date & Method Card */}
            <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/60 to-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Settlement Details
                </span>
                <span className="text-[10px] font-semibold text-emerald-700">
                  Currency: PKR (Rs.)
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Amount (Rs.) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-emerald-700">
                      Rs
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      disabled={saving}
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className={`${inputClass} pl-9 font-semibold`}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      type="date"
                      required
                      disabled={saving}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Payment Method
                  </label>
                  <div className="relative">
                    <CreditCard className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <select
                      disabled={saving}
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      className={inputClass}
                    >
                      <option value="cash">Cash</option>
                      <option value="bank">Bank Transfer</option>
                      <option value="card">Card</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Reference & Notes Card */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Voucher &amp; Notes
                </span>
                <span className="text-[10px] text-slate-400">Optional</span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Reference / Cheque #
                  </label>
                  <div className="relative">
                    <FileText className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600/80" />
                    <input
                      type="text"
                      disabled={saving}
                      placeholder="e.g. CHQ-4092 or TXN-881"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Notes
                  </label>
                  <div className="relative">
                    <StickyNote className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600/80" />
                    <input
                      type="text"
                      disabled={saving}
                      placeholder="e.g. Purchase bill settlement"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}
          </form>
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="record-payment-form"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saving ? "Saving..." : "Save payment"}
          </button>
        </div>
      </div>
    </div>
  );
}
