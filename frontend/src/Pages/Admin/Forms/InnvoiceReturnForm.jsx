import React, { useState, useEffect } from "react";
import {
  X,
  RotateCcw,
  Calendar,
  MessageSquareText,
  PackageCheck,
  Info,
  CheckCircle2,
} from "lucide-react";

export default function InvoiceReturnModal({
  isOpen,
  onClose,
  onSubmit,
  invoice = null,
  title,
  entityType = "sales",
}) {
  const [returnDate, setReturnDate] = useState("");
  const [reason, setReason] = useState("");
  const [returnItems, setReturnItems] = useState([]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setReturnDate(today);

    if (invoice) {
      const itemsList =
        Array.isArray(invoice.itemList) && invoice.itemList.length > 0
          ? invoice.itemList
          : [
              {
                id: 1,
                name: invoice.items || "Wireless keyboard",
                invoiced: invoice.quantity || 10,
                alreadyReturned: invoice.alreadyReturned || 0,
                returnQuantity: 0,
              },
            ];

      setReturnItems(
        itemsList.map((item) => ({
          ...item,
          returnQuantity: item.returnQuantity || 0,
        })),
      );
    }
  }, [invoice, isOpen]);

  if (!isOpen || !invoice) return null;

  const handleQtyChange = (id, newQty) => {
    setReturnItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const maxAllowed = item.invoiced - item.alreadyReturned;
          const parsedQty = parseInt(newQty, 10) || 0;
          return {
            ...item,
            returnQuantity: Math.max(0, Math.min(parsedQty, maxAllowed)),
          };
        }
        return item;
      }),
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      invoiceId: invoice.id,
      returnDate,
      reason,
      items: returnItems.filter((item) => item.returnQuantity > 0),
      entityType,
    };

    if (onSubmit) onSubmit(payload);
    onClose();
  };

  const isPurchase =
    (title && String(title).toLowerCase().includes("purchase")) ||
    (entityType && String(entityType).toLowerCase().includes("purchase")) ||
    (invoice &&
      String(invoice.type || "")
        .toLowerCase()
        .includes("purchase")) ||
    Boolean(invoice?.supplier) ||
    Boolean(invoice?.vendor);

  const modalTitle = title || (isPurchase ? "Purchase return" : "Sales return");

  const totalReturnUnits = returnItems.reduce(
    (sum, item) => sum + (Number(item.returnQuantity) || 0),
    0,
  );

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* HEADER */}
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-5 py-3.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <RotateCcw size={17} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight text-white sm:text-base">
                    {modalTitle}
                  </h2>
                  {invoice.id && (
                    <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                      {invoice.id}
                    </span>
                  )}
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold capitalize text-emerald-50 ring-1 ring-white/25">
                    {isPurchase ? "Purchase" : "Sales"}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-emerald-100">
                  Select return quantities and record return details
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:bg-white/20 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4 text-xs sm:p-5">
          <form
            id="create-return-form"
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {/* ROW 1: RETURN DATE & REASON */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Return Information
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 size={11} className="text-green-600" />
                  {totalReturnUnits} Units Selected
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Return date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="date"
                      required
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold text-slate-700">
                    Reason
                  </label>
                  <div className="relative">
                    <MessageSquareText
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      placeholder="Enter reason for return..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RETURN ITEMS TABLE */}
            <div className="overflow-hidden rounded-xl border border-emerald-200/80 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/40 px-4 py-2.5">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <PackageCheck size={13} className="text-emerald-600" />
                  Returnable Items
                </span>
                <span className="text-[10px] font-medium text-slate-500">
                  {returnItems.length}{" "}
                  {returnItems.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3 text-center">Invoiced</th>
                      <th className="px-4 py-3 text-center">
                        Already returned
                      </th>
                      <th className="px-4 py-3 text-center sm:pr-6">
                        Return quantity
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-100/70">
                    {returnItems.map((item) => {
                      const maxAllowed = Math.max(
                        0,
                        Number(item.invoiced || 0) -
                          Number(item.alreadyReturned || 0),
                      );

                      return (
                        <tr
                          key={item.id}
                          className="transition-colors duration-150 hover:bg-emerald-50/40"
                        >
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {item.name}
                          </td>
                          <td className="px-4 py-3 text-center font-mono font-medium text-slate-600">
                            {item.invoiced}
                          </td>
                          <td className="px-4 py-3 text-center font-mono font-medium text-slate-600">
                            {item.alreadyReturned}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <input
                              type="number"
                              min="0"
                              max={maxAllowed}
                              value={item.returnQuantity}
                              onChange={(e) =>
                                handleQtyChange(item.id, e.target.value)
                              }
                              className="w-24 rounded-xl border border-emerald-200/80 bg-emerald-50/30 px-2.5 py-1.5 text-center font-mono text-xs font-semibold text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* INFO TEXT FOOTER */}
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600">
              <Info size={14} className="mt-0.5 shrink-0 text-emerald-600" />
              <p>
                Refund value includes the original invoice&apos;s proportional
                discount and tax. Cash refunds are recorded separately in
                Payments.
              </p>
            </div>
          </form>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="create-return-form"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <RotateCcw size={13} />
            Post return
          </button>
        </div>
      </div>
    </div>
  );
}
