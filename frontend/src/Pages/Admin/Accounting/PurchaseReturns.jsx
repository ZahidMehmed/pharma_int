import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useSearchParams } from "react-router-dom";
import {
  Search,
  RotateCcw,
  FileText,
  CalendarDays,
  ArrowUpDown,
  Package,
  UserRound,
  RefreshCw,
} from "lucide-react";
import {
  getAllPurchaseReturns,
  getPurchaseInvoiceById,
  clearCurrentPurchaseInvoice,
} from "../../../StoreAndHooks/slices/purchaseInvSlice";
import ViewInvoiceModal from "../viewModals/InvoiceModal";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";
import Pagination from "../../../components/Pagination";

export default function PurchaseReturns() {
  const formatDate = useDateFormat();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    returns = [],
    returnsLoading,
    returnsCurrentPage = 1,
    returnsTotalPages = 1,
    totalReturns = 0,
    currentInvoice,
    detailsLoading,
  } = useSelector((state) => state.purchaseInvoice);
  console.log("return", returns);
  const settingsB = useSelector(
    (state) => state.businessSettings?.settings || {},
  );
  const business = settingsB.businessDetails || {};
  const currency = business.currency || "PKR";

  const { settings } = useSelector((state) => state.businessSettings || {});
  const preferences = settings?.systemPreferences || {};
  const paginationLimit = Number(preferences.paginationLimit) || 10;
  const defaultPeriod = preferences.defaultPeriod || "all";

  const search = searchParams.get("search") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const sortOrder = searchParams.get("sortOrder") || "desc";
  const totalPages = Math.max(1, Number(returnsTotalPages) || 1);

  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        getAllPurchaseReturns({
          search: search.trim(),
          page,
          limit: paginationLimit,
          period: defaultPeriod,
          ...(defaultPeriod === "custom" && {
            startDate: preferences.customStartDate?.slice(0, 10),
            endDate: preferences.customEndDate?.slice(0, 10),
          }),
          sortBy,
          sortOrder,
        }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [
    dispatch,
    search,
    page,
    paginationLimit,
    defaultPeriod,
    preferences.customStartDate,
    preferences.customEndDate,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    if (page > totalPages) {
      updateParams({ page: totalPages });
    }
  }, [page, totalPages]);

  const updateParams = (values) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        Object.entries(values).forEach(([key, value]) => {
          params.set(key, String(value));
        });
        return params;
      },
      { replace: true },
    );
  };

  const handleViewInvoice = async (invoiceId) => {
    if (!invoiceId) {
      alert("Original invoice ID not found.");
      return;
    }

    dispatch(clearCurrentPurchaseInvoice());
    setShowViewModal(true);

    try {
      await dispatch(getPurchaseInvoiceById(invoiceId)).unwrap();
    } catch (error) {
      setShowViewModal(false);
    }
  };

  const handleCloseView = () => {
    setShowViewModal(false);
    dispatch(clearCurrentPurchaseInvoice());
  };

  const handleSort = (field) => {
    updateParams({
      sortBy: field,
      sortOrder: sortBy === field && sortOrder === "asc" ? "desc" : "asc",
      page: 1,
    });
  };

  const handleReset = () => {
    setSearchParams({
      page: "1",
      limit: String(paginationLimit),
      sortBy: "createdAt",
      sortOrder: "desc",
    });
  };

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-PK", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const startIndex = returns.length ? (page - 1) * paginationLimit + 1 : 0;
  const endIndex = returns.length ? startIndex + returns.length - 1 : 0;

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <RotateCcw size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Purchase returns
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalReturns} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage returned items and vendor credit amounts.
              </p>
            </div>
          </div>

          <NavLink
            to="/purchases"
            style={{ textDecoration: "none" }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <RotateCcw size={15} /> Select an invoice to return
          </NavLink>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm">
          <div className="flex flex-col items-center justify-between gap-3.5 border-b border-emerald-100 bg-emerald-50/30 p-4 sm:flex-row sm:p-5">
            <div className="relative w-full sm:w-80">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
              />
              <input
                type="text"
                placeholder="Search return or invoice number..."
                value={search}
                onChange={(e) =>
                  updateParams({ search: e.target.value, page: 1 })
                }
                className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3.5 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
              />
            </div>

            <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
                <span>{totalReturns} records</span>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <RefreshCw size={13} /> Reset
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="relative">
              {returnsLoading && returns.length > 0 && (
                <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                  <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full min-w-max text-left text-xs text-slate-600">
                  <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <tr>
                      <th className="whitespace-nowrap px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleSort("returnList.returnInvoiceNumber")
                          }
                          className="inline-flex items-center gap-1.5 hover:text-emerald-600"
                        >
                          Return # <ArrowUpDown size={12} />
                        </button>
                      </th>
                      <th className="whitespace-nowrap px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleSort("returnList.returnDate")}
                          className="inline-flex items-center gap-1.5 hover:text-emerald-600"
                        >
                          Date <ArrowUpDown size={12} />
                        </button>
                      </th>
                      <th className="whitespace-nowrap px-5 py-3.5">
                        Original invoice
                      </th>
                      <th className="whitespace-nowrap px-5 py-3.5">
                        Supplier
                      </th>
                      <th className="whitespace-nowrap px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleSort("returnList.returnAmount")}
                          className="inline-flex items-center gap-1.5 hover:text-emerald-600"
                        >
                          Credit amount <ArrowUpDown size={12} />
                        </button>
                      </th>
                      <th className="whitespace-nowrap px-5 py-3.5">
                        Returned items
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-emerald-100/70">
                    {returns.length ? (
                      returns.map((item, index) => (
                        <tr
                          key={item._id || item.returnInvoiceNumber || index}
                          className="transition-colors duration-150 hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-5 py-3.5 font-mono font-bold text-emerald-700">
                            <div className="flex items-center gap-2">
                              <RotateCcw
                                size={14}
                                className="text-emerald-600"
                              />
                              {item.returnInvoiceNumber || "-"}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                            <div className="flex items-center gap-2">
                              <CalendarDays
                                size={14}
                                className="text-emerald-600/80"
                              />
                              {formatDate(item.returnDate)}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 font-mono font-medium text-slate-800">
                            <button
                              type="button"
                              onClick={() =>
                                handleViewInvoice(item.originalInvoiceId)
                              }
                              className="flex items-center gap-2 whitespace-nowrap transition-colors hover:text-emerald-700"
                            >
                              <FileText
                                size={14}
                                className="text-emerald-600/80"
                              />
                              {item.originalPurchaseInvoiceNumber || "-"}
                            </button>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                            <div className="flex items-center gap-2">
                              <UserRound
                                size={14}
                                className="text-emerald-600/80"
                              />
                              {`${item.supplier.distributor_name} (${item.supplier.company_name} ) ` ||
                                `_`}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-slate-900">
                            <span className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-emerald-900">
                              {currency} {formatAmount(item.returnAmount)}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex min-w-52 flex-col gap-1.5">
                              {item.returnedItems?.length
                                ? item.returnedItems.map((product, i) => (
                                    <div
                                      key={product._id || i}
                                      className="flex items-center gap-1.5 whitespace-nowrap text-slate-600"
                                    >
                                      <Package
                                        size={13}
                                        className="shrink-0 text-emerald-600/80"
                                      />
                                      <span>
                                        {product.productName ||
                                          product.product?.name ||
                                          "Product"}
                                        <span className="ml-1 font-semibold text-emerald-700">
                                          × {product.quantity}
                                        </span>
                                      </span>
                                    </div>
                                  ))
                                : "-"}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : returnsLoading ? (
                      <tr>
                        <td colSpan="6" className="py-16 text-center">
                          <RefreshCw
                            size={22}
                            className="mx-auto animate-spin text-emerald-600"
                          />
                          <span className="mt-2 block text-xs text-slate-400">
                            Loading returns...
                          </span>
                        </td>
                      </tr>
                    ) : (
                      <tr>
                        <td colSpan="6" className="py-16 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <RotateCcw
                              size={28}
                              className="text-emerald-500/70"
                            />
                            <span className="text-xs font-medium text-slate-600">
                              No purchase returns found.
                            </span>
                            <span className="text-[11px]">
                              Try another search or create a new return.
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <Pagination
            totalItems={totalReturns || 0}
            startIndex={startIndex}
            currentItemsCount={endIndex - startIndex + 1}
            currentPage={returnsCurrentPage || page}
            totalPages={totalPages}
            onPageChange={(newPage) => updateParams({ page: newPage })}
            loading={returnsLoading}
          />
        </div>
      </div>

      {showViewModal && (
        <ViewInvoiceModal
          isOpen={showViewModal}
          invoice={currentInvoice}
          loading={detailsLoading}
          onClose={handleCloseView}
          title="Purchase invoice"
        />
      )}
    </div>
  );
}
