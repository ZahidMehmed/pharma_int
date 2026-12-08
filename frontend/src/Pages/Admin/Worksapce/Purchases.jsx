import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  Loader2,
  Eye,
  ReceiptText,
  RotateCcw,
} from "lucide-react";
import InvoiceForm from "../Forms/InvoiceForm";
import ViewInvoiceModal from "../viewModals/InvoiceModal";
import {
  getAllPurchaseInvoices,
  createPurchaseInvoice,
  getPurchaseInvoiceById,
  clearCurrentPurchaseInvoice,
} from "../../../StoreAndHooks/slices/purchaseInvSlice";
import { getProducts } from "../../../StoreAndHooks/slices/productSlice";
import { getSupplierList } from "../../../StoreAndHooks/slices/supplierSlice";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";
import Pagination from "../../../components/Pagination";

const emptyForm = {
  party: "",
  date: new Date().toISOString().split("T")[0],
  items: [],
  notes: "",
  discountAmount: 0,
  taxAmount: 0,
  paymentMethod: "Cash",
  paidAmount: 0,
};

export default function PurchaseInvoices() {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const formatDate = useDateFormat();

  const search = params.get("search") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const { settings } = useSelector((state) => state.businessSettings || {});
  const preferences = settings?.systemPreferences || {};
  const limit = Number(preferences.paginationLimit) || 10;
  const period = preferences.defaultPeriod || "all";

  const {
    invoices = [],
    loading,
    detailsLoading,
    totalPages = 1,
    totalInvoices = 0,
    currentInvoice: selectedInvoice,
  } = useSelector((state) => state.purchaseInvoice);

  const suppliers = useSelector((state) => state.suppliers?.suppliers || []);
  const products = useSelector((state) => state.product?.products || []);

  const [formData, setFormData] = useState(emptyForm);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const updateParams = (values) => {
    setParams((prev) => {
      Object.entries(values).forEach(([key, value]) =>
        prev.set(key, String(value)),
      );
      return prev;
    });
  };

  useEffect(() => {
    if (params.get("limit") !== String(limit)) {
      updateParams({ limit });
    }
  }, [limit]);

  useEffect(() => {
    dispatch(getSupplierList({ limit: "all", status: "active" }));
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        getAllPurchaseInvoices({
          search: search.trim(),
          page,
          limit,
          period,
          ...(period === "custom" && {
            startDate: preferences.customStartDate?.slice(0, 10),
            endDate: preferences.customEndDate?.slice(0, 10),
          }),
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [
    dispatch,
    search,
    page,
    limit,
    period,
    preferences.customStartDate,
    preferences.customEndDate,
    refresh,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        getProducts({
          search: searchQuery.trim(),
          page: 1,
          limit: 10,
          status: "active",
        }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, searchQuery]);

  const handleView = async (id) => {
    dispatch(clearCurrentPurchaseInvoice());
    setShowViewModal(true);

    try {
      await dispatch(getPurchaseInvoiceById(id)).unwrap();
    } catch {
      setShowViewModal(false);
    }
  };

  const handleAddItem = (product) => {
    const id = product._id || product.id;

    setFormData((prev) => {
      const exists = prev.items.some(
        (item) => (item.product || item.id) === id,
      );

      return {
        ...prev,
        items: exists
          ? prev.items.map((item) =>
              (item.product || item.id) === id
                ? { ...item, quantity: item.quantity + 1 }
                : item,
            )
          : [
              ...prev.items,
              {
                ...product,
                id,
                product: id,
                name: product.name,
                price: Number(product.price || product.salePrice || 0),
                quantity: 1,
              },
            ],
      };
    });

    setSearchQuery("");
  };

  const handleQtyChange = (id, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        (item.product || item.id) === id
          ? { ...item, quantity: Math.max(1, Number(value) || 1) }
          : item,
      ),
    }));
  };

  const handleRemoveItem = (id) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => (item.product || item.id) !== id),
    }));
  };

  const subtotal = formData.items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );

  const grandTotal = Math.max(
    0,
    subtotal -
      Number(formData.discountAmount || 0) +
      Number(formData.taxAmount || 0),
  );

  const handleSubmit = async () => {
    const payload = {
      supplier: formData.party,
      invoiceDate: formData.date,
      items: formData.items.map((item) => ({
        product: item.product || item.id,
        productName: item.name,
        quantity: Number(item.quantity),
        price: Number(item.price),
        total: Number(item.price) * Number(item.quantity),
      })),
      subtotal,
      discountAmount: Number(formData.discountAmount) || 0,
      taxAmount: Number(formData.taxAmount) || 0,
      grandTotal,
      paidAmount: Number(formData.paidAmount) || 0,
      notes: formData.notes,
    };

    await dispatch(createPurchaseInvoice(payload)).unwrap();

    setFormData(emptyForm);
    setSearchQuery("");
    setRefresh((prev) => prev + 1);
  };

  const getPaymentBadge = (paymentStatus) => {
    if (paymentStatus === "paid") {
      return {
        label: "Paid",
        badgeClass: "bg-green-100 text-green-800 ring-1 ring-green-300",
        dotClass: "bg-green-600",
      };
    }

    if (paymentStatus === "partial") {
      return {
        label: "Partial",
        badgeClass: "bg-amber-50 text-amber-700 ring-1 ring-amber-300",
        dotClass: "bg-amber-500",
      };
    }

    return {
      label: "Unpaid",
      badgeClass: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
      dotClass: "bg-rose-500",
    };
  };

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <ReceiptText size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Purchases &amp; bills
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalInvoices} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Posted supplier bills and purchase transactions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setFormData(emptyForm);
              setSearchQuery("");
              setIsAddModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            New purchase
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3.5 border-b border-emerald-100 bg-emerald-50/30 p-4 sm:p-5 md:flex-row md:items-center">
            <div className="flex w-full flex-wrap items-center gap-2.5 md:w-auto">
              <div className="relative w-full sm:w-72">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                />
                <input
                  value={search}
                  onChange={(e) =>
                    updateParams({ search: e.target.value, page: 1 })
                  }
                  placeholder="Search invoice or supplier..."
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              {search && (
                <button
                  type="button"
                  onClick={() => updateParams({ search: "", page: 1 })}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>{totalInvoices} records</span>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <div className="relative">
              {loading && (
                <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                  <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
                </div>
              )}

              <table className="w-full table-auto text-left text-xs text-slate-600">
                <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <tr>
                    {[
                      "Invoice",
                      "Date",
                      "Distributors",
                      "Total",
                      "Status",
                      "Action",
                    ].map((h) => (
                      <th
                        key={h}
                        className={`whitespace-nowrap px-5 py-3.5 ${
                          ["Total", "Action", "Status"].includes(h)
                            ? "text-center"
                            : ""
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-100/70">
                  {invoices.length === 0 && loading ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="h-[320px] text-center text-slate-400"
                      >
                        <Loader2 className="mr-2 inline h-4 w-4 animate-spin text-emerald-600" />
                        Loading purchase invoices...
                      </td>
                    </tr>
                  ) : invoices.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="h-[320px] text-center text-slate-400"
                      >
                        No purchase invoices found.
                      </td>
                    </tr>
                  ) : (
                    invoices.map((inv) => {
                      const badge = getPaymentBadge(inv.paymentStatus);

                      return (
                        <tr
                          key={inv._id}
                          className="transition-colors duration-150 hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-emerald-700">
                            {inv.invoiceNumber}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                            {formatDate(inv.invoiceDate)}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 font-medium text-slate-800">
                            {`${inv.supplier?.distributor_name} (${inv.supplier?.company_name} ${inv.supplier?.branch_number})` ||
                              "-"}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-center font-semibold text-slate-800">
                            {Number(inv.grandTotal || 0).toLocaleString(
                              "en-US",
                              {
                                minimumFractionDigits: 2,
                              },
                            )}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-center">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${badge.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${badge.dotClass}`}
                              />
                              {badge.label}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleView(inv._id)}
                              title="View Invoice"
                              className="inline-flex items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100"
                            >
                              <Eye size={14} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            totalItems={totalInvoices}
            startIndex={totalInvoices ? (page - 1) * limit + 1 : 0}
            currentItemsCount={Math.min(
              limit,
              Math.max(0, totalInvoices - (page - 1) * limit),
            )}
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(newPage) => updateParams({ page: newPage })}
            loading={loading}
          />
        </div>
      </div>

      <InvoiceForm
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleSubmit}
        title="Create a purchase"
        subtitle="Add products, confirm payment, and post your purchase bill."
        submitButtonText="Post purchase"
        partyTypeLabel="distributor"
        partyOptions={suppliers}
        formData={formData}
        onFieldChange={(field, value) =>
          setFormData((prev) => ({ ...prev, [field]: value }))
        }
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sampleProducts={products}
        onAddItem={handleAddItem}
        onQtyChange={handleQtyChange}
        onRemoveItem={handleRemoveItem}
        subtotal={subtotal}
      />

      {showViewModal &&
        (detailsLoading ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm">
            <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-white px-6 py-4 text-xs font-semibold text-slate-700 shadow-xl">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
              Loading purchase invoice...
            </div>
          </div>
        ) : selectedInvoice ? (
          <ViewInvoiceModal
            invoice={selectedInvoice}
            title="Purchase invoice"
            onClose={() => {
              setShowViewModal(false);
              dispatch(clearCurrentPurchaseInvoice());
            }}
          />
        ) : null)}
    </div>
  );
}
