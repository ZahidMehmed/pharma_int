import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  X,
  Printer,
  Building2,
  UserCheck,
  Phone,
  Mail,
  MapPin,
  Wallet,
  TrendingUp,
  TrendingDown,
  FileSpreadsheet,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  Loader2,
  AlertCircle,
  ShieldCheck,
  ReceiptText,
} from "lucide-react";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";

export default function LedgerModal({
  isOpen,
  onClose,
  party,
  partyType,
  ledger = [],
  loading,
  error,
}) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setEntered(false);
      return;
    }
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, [isOpen]);

  const formatDate = useDateFormat();
  const settings = useSelector(
    (state) => state.businessSettings?.settings || {},
  );

  if (!isOpen || !party) return null;

  const account = ledger?.[partyType] || ledger || {};
  const transactions = account.transactions || [];
  const isSupplier = partyType === "supplier";

  const openingBalance = Number(
    account.openingBalance ?? party.openingBalance ?? 0,
  );
  const closingBalance = Number(
    account.closingReceivable ??
      account.closingPayable ??
      party.closingBalance ??
      0,
  );

  const totalDebit = transactions.reduce(
    (sum, t) => sum + Number(t.debit || 0),
    0,
  );
  const totalCredit = transactions.reduce(
    (sum, t) => sum + Number(t.credit || 0),
    0,
  );

  const business = settings.businessDetails || {};
  const invoicePreferences = settings.invoicePreferences || {};
  const currency = business.currency || "PKR";
  const footer =
    invoicePreferences.invoiceFooter || "Thank you for your business.";

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm transition-opacity duration-300 ${
        entered ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className={`relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl transition-all duration-300 ease-out print:max-h-none print:shadow-none ${
          entered
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-4 scale-95 opacity-0"
        }`}
      >
        {/* Top Green Pharmacy Header */}
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-5 py-4 text-white">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm transition-transform duration-300 hover:scale-105">
                {isSupplier ? (
                  <Building2 className="h-5 w-5 text-white" />
                ) : (
                  <UserCheck className="h-5 w-5 text-white" />
                )}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-base font-bold tracking-tight sm:text-lg">
                    {party.company_name || party.name || "-"}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-50 ring-1 ring-white/25">
                    <ShieldCheck className="h-3 w-3" />
                    {partyType} Ledger
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-emerald-100">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3 w-3 text-emerald-200" />
                    {party.phone || party.contact || "No contact"}
                  </span>
                  {party.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3 text-emerald-200" />
                      {party.email}
                    </span>
                  )}
                  {party.address && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-emerald-200" />
                      {party.address}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-emerald-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-50 active:translate-y-0"
              >
                <Printer className="h-3.5 w-3.5 text-green-600" />
                Print Statement
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close ledger modal"
                className="rounded-xl bg-white/10 p-2 text-white/85 transition-all duration-200 hover:rotate-90 hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {/* Animated KPI Summary Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div
              style={{ transitionDelay: "60ms" }}
              className={`rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md ${
                entered
                  ? "translate-y-0 opacity-100"
                  : "translate-y-3 opacity-0"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Opening Balance
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Wallet className="h-3.5 w-3.5" />
                </span>
              </div>
              <h3 className="mt-1.5 text-lg font-bold tabular-nums text-slate-800">
                {formatAmount(openingBalance)}{" "}
                <span className="text-[11px] font-semibold text-slate-400">
                  {currency}
                </span>
              </h3>
            </div>

            <div
              style={{ transitionDelay: "120ms" }}
              className={`rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md ${
                entered
                  ? "translate-y-0 opacity-100"
                  : "translate-y-3 opacity-0"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Total Debit
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <TrendingUp className="h-3.5 w-3.5" />
                </span>
              </div>
              <h3 className="mt-1.5 text-lg font-bold tabular-nums text-rose-600">
                {formatAmount(totalDebit)}{" "}
                <span className="text-[11px] font-semibold text-rose-400">
                  {currency}
                </span>
              </h3>
            </div>

            <div
              style={{ transitionDelay: "180ms" }}
              className={`rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md ${
                entered
                  ? "translate-y-0 opacity-100"
                  : "translate-y-3 opacity-0"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Total Credit
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-green-50 text-green-600">
                  <TrendingDown className="h-3.5 w-3.5" />
                </span>
              </div>
              <h3 className="mt-1.5 text-lg font-bold tabular-nums text-emerald-600">
                {formatAmount(totalCredit)}{" "}
                <span className="text-[11px] font-semibold text-emerald-500">
                  {currency}
                </span>
              </h3>
            </div>

            <div
              style={{ transitionDelay: "240ms" }}
              className={`rounded-xl border p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
                closingBalance > 0
                  ? "border-emerald-300 bg-gradient-to-br from-emerald-50 via-green-50/70 to-white"
                  : "border-emerald-100 bg-white"
              } ${
                entered
                  ? "translate-y-0 opacity-100"
                  : "translate-y-3 opacity-0"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  {isSupplier ? "Closing Payable" : "Closing Receivable"}
                </p>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-green-600 text-white shadow-sm">
                  <ReceiptText className="h-3.5 w-3.5" />
                </span>
              </div>
              <h3
                className={`mt-1.5 text-lg font-bold tabular-nums ${
                  closingBalance > 0 ? "text-green-700" : "text-slate-800"
                }`}
              >
                {formatAmount(closingBalance)}{" "}
                <span className="text-[11px] font-semibold text-emerald-600">
                  {currency}
                </span>
              </h3>
            </div>
          </div>

          {/* Transaction Ledger Table Card */}
          <div
            style={{ transitionDelay: "280ms" }}
            className={`overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition-all duration-300 ${
              entered ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100/80 bg-gradient-to-r from-emerald-50/60 to-white px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100/70 text-emerald-700">
                  <FileSpreadsheet className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800 sm:text-sm">
                    Transaction History
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Pharmacy account statement &amp; running balance
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-600" />
                {transactions.length} Records
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[660px] table-fixed text-left text-xs">
                <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <tr>
                    <th className="w-[18%] px-4 py-3 align-middle">Date</th>
                    <th className="w-[34%] px-4 py-3 align-middle">
                      Reference / Voucher
                    </th>
                    <th className="w-[16%] px-4 py-3 text-center align-middle">
                      Debit
                    </th>
                    <th className="w-[16%] px-4 py-3 text-center align-middle">
                      Credit
                    </th>
                    <th className="w-[16%] px-4 py-3 text-center align-middle">
                      Balance
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-50">
                  {loading ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-12 text-center text-slate-500"
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                          <span className="font-medium">
                            Loading pharmacy ledger transactions...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-12 text-center text-rose-600"
                      >
                        <div className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 font-medium">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{error}</span>
                        </div>
                      </td>
                    </tr>
                  ) : transactions.length > 0 ? (
                    transactions.map((transaction, index) => {
                      const debitVal = Number(transaction.debit || 0);
                      const creditVal = Number(transaction.credit || 0);

                      return (
                        <tr
                          key={transaction._id || index}
                          className="group transition-colors duration-150 hover:bg-emerald-50/50"
                        >
                          <td className="whitespace-nowrap px-4 py-3 align-middle text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-emerald-600/70 transition-transform duration-200 group-hover:scale-110" />
                              {formatDate(
                                transaction.paymentDate || transaction.date,
                              )}
                            </span>
                          </td>

                          <td className="truncate px-4 py-3 align-middle font-medium text-slate-700">
                            <span className="inline-block rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200/70 transition-colors group-hover:bg-white group-hover:ring-emerald-200">
                              {transaction.ref || transaction.notes || "-"}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-center align-middle tabular-nums">
                            {debitVal > 0 ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-600">
                                <ArrowUpRight className="h-3 w-3" />
                                {formatAmount(debitVal)}
                              </span>
                            ) : (
                              <span className="text-slate-300">0.00</span>
                            )}
                          </td>

                          <td className="px-4 py-3 text-center align-middle tabular-nums">
                            {creditVal > 0 ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                                <ArrowDownLeft className="h-3 w-3" />
                                {formatAmount(creditVal)}
                              </span>
                            ) : (
                              <span className="text-slate-300">0.00</span>
                            )}
                          </td>

                          <td className="px-4 py-3 text-center align-middle tabular-nums">
                            <span className="inline-block rounded-lg bg-emerald-50/70 px-2.5 py-0.5 font-bold text-slate-800 ring-1 ring-emerald-200/70">
                              {formatAmount(transaction.runningBalance)}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-12 text-center text-slate-400"
                      >
                        <div className="flex flex-col items-center justify-center gap-1.5">
                          <FileSpreadsheet className="h-7 w-7 text-emerald-300" />
                          <p className="text-xs font-semibold text-slate-600">
                            No transaction history available
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Invoices and payment entries for this {partyType}{" "}
                            will appear here.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-100 bg-emerald-50/40 px-4 py-2.5 text-[10px] text-slate-500">
              <span>
                Showing{" "}
                <strong className="text-emerald-800">
                  {transactions.length}
                </strong>{" "}
                ledger entries
              </span>
              <span className="italic text-slate-400">{footer}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
