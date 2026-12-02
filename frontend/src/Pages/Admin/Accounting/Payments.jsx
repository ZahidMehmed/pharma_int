import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Search, Plus, Wallet, RotateCcw } from "lucide-react";
import Pagination from "../../../components/Pagination";
import PaymentModal from "../Forms/PaymentForm";
import {
  addPartyPayment,
  getAllTransactions,
} from "../../../StoreAndHooks/slices/paymentSlice";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";

export default function Payments() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const formatDate = useDateFormat();
  const {
    transactions = [],
    pagination = {},
    loading,
  } = useSelector((state) => state.payments || {});
  console.log("______________t", transactions);
  const { settings } = useSelector((state) => state.businessSettings || {});
  const preferences = settings?.systemPreferences || {};
  const itemsPerPage = Number(preferences.paginationLimit) || 10;
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || "",
  );
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const currentPage = Math.max(1, Number(searchParams.get("page")) || 1);
  const search = searchParams.get("search") || "";
  const totalPages = Math.max(1, Number(pagination.totalPages) || 1);
  const totalRecords = Number(pagination.total) || 0;

  const updateParams = (page, searchValue = searchTerm) => {
    const params = new URLSearchParams();
    params.set("page", String(page));
    if (searchValue.trim()) {
      params.set("search", searchValue.trim());
    }
    setSearchParams(params);
  };

  useEffect(() => {
    setSearchTerm(search);
  }, [search]);

  useEffect(() => {
    if (currentPage > totalPages) {
      updateParams(totalPages, search);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        getAllTransactions({
          page: currentPage,
          search,
          partyType: "all",
        }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, currentPage, search, itemsPerPage]);

  const handleSavePayment = () => {
    setIsPaymentModalOpen(false);
    dispatch(
      getAllTransactions({
        page: currentPage,
        search,
        partyType: "all",
      }),
    );
  };

  const getDirection = (item) => {
    if (item.transactionType === "invoice") {
      return item.partyType === "customer"
        ? "Sales Invoice"
        : "Purchase Invoice";
    }

    if (item.partyType === "customer") {
      return item.direction === "credit" ? "Received" : "Paid out";
    }
    return item.direction === "debit" ? "Received" : "Paid out";
  };

  const settingsB = useSelector(
    (state) => state.businessSettings?.settings || {},
  );
  const business = settingsB.businessDetails || {};
  const currency = business.currency || "PKR";

  const formatMethod = (method) =>
    method ? method.charAt(0).toUpperCase() + method.slice(1) : "—";

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <Wallet size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Payments
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalRecords} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Money received, paid, and refunded
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPaymentModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Record payment
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3.5 border-b border-emerald-100 bg-emerald-50/30 p-4 sm:p-5 md:flex-row md:items-center">
            <div className="flex w-full flex-wrap items-center gap-2.5 md:w-auto">
              <div className="relative w-full sm:w-80">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                />
                <input
                  type="text"
                  placeholder="Search reference or party..."
                  value={searchTerm}
                  onChange={(e) => {
                    const value = e.target.value;
                    setSearchTerm(value);
                    updateParams(1, value);
                  }}
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    updateParams(1, "");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>{totalRecords} records</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="relative">
              {loading && (
                <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                  <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
                </div>
              )}

              <div
                className={`transition-opacity duration-200 ${loading ? "opacity-60" : "opacity-100"}`}
              >
                <div className="relative">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      <tr>
                        <th className="whitespace-nowrap px-5 py-3.5">Date</th>
                        <th className="whitespace-nowrap px-5 py-3.5">Party</th>
                        <th className="whitespace-nowrap px-5 py-3.5">
                          Party Type
                        </th>
                        <th className="whitespace-nowrap px-5 py-3.5">
                          Direction
                        </th>
                        <th className="whitespace-nowrap px-5 py-3.5">
                          Amount
                        </th>
                        <th className="whitespace-nowrap px-5 py-3.5">
                          Method
                        </th>
                        <th className="whitespace-nowrap px-5 py-3.5">
                          Reference
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-emerald-100/70">
                      {transactions.length > 0 ? (
                        transactions.map((item) => {
                          const direction = getDirection(item);

                          return (
                            <tr
                              key={item._id}
                              className="transition-colors duration-150 hover:bg-emerald-50/40"
                            >
                              <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-slate-500">
                                {formatDate(item.paymentDate || item.createdAt)}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                                {item.company_name}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 capitalize text-slate-600">
                                {item.partyType === "supplier"
                                  ? "distributors"
                                  : ""}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5">
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                    direction === "Received"
                                      ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                                      : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                                  }`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                      direction === "Received"
                                        ? "bg-green-600"
                                        : "bg-amber-500"
                                    }`}
                                  />
                                  {direction}
                                </span>
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 font-mono font-semibold text-slate-900">
                                {currency}{" "}
                                {Number(item.amount || 0).toLocaleString(
                                  "en-PK",
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  },
                                )}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                                {formatMethod(item.paymentMethod)}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 font-mono text-slate-500">
                                {item.ref || "—"}
                              </td>
                            </tr>
                          );
                        })
                      ) : !loading ? (
                        <tr>
                          <td
                            colSpan="7"
                            className="py-16 text-center text-xs font-medium text-slate-400"
                          >
                            No payments found.
                          </td>
                        </tr>
                      ) : (
                        <tr>
                          <td
                            colSpan="7"
                            className="py-16 text-center text-xs text-slate-400"
                          >
                            Loading transactions...
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {loading && transactions.length > 0 && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {totalRecords > 0 && (
            <Pagination
              totalItems={totalRecords}
              startIndex={(currentPage - 1) * itemsPerPage}
              currentItemsCount={Math.min(
                itemsPerPage,
                totalRecords - (currentPage - 1) * itemsPerPage,
              )}
              currentPage={currentPage}
              totalPages={totalPages}
              pages={Array.from({ length: totalPages }, (_, i) => i + 1)}
              onPageChange={updateParams}
              loading={loading}
            />
          )}
        </div>
      </div>

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onSave={handleSavePayment}
        addPartyPayment={addPartyPayment}
        paymentData={null}
      />
    </div>
  );
}
