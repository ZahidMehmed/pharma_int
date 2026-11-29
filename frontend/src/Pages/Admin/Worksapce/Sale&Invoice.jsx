import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  Loader2,
  Eye,
  Receipt,
  Calendar,
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";
import InvoiceForm from "../Forms/InvoiceForm";
import ViewInvoiceModal from "../viewModals/InvoiceModal";
import { getProducts } from "../../../StoreAndHooks/slices/productSlice";
import { getCustomerList } from "../../../StoreAndHooks/slices/customerSlice";
import {
  getAllSaleInvoices,
  createSaleInvoice,
  getSaleInvoiceById,
  clearSelectedInvoice,
} from "../../../StoreAndHooks/slices/saleInvoiceSlice";
import Pagination from "../../../components/Pagination";

const initialForm = {
  party: "",
  date: new Date().toISOString().split("T")[0],
  items: [],
  notes: "",
  discountAmount: 0,
  taxAmount: 0,
  paymentMethod: "Cash",
  paidAmount: 0,
  customerDetails: {
    name: "",
    contact: "",
    cnic: "",
  },
  prescriberDetails: {
    doctorName: "",
    clinicName: "",
    contact: "",
  },
};

export default function SaleInvoices() {
  const dispatch = useDispatch();
  const formatDate = useDateFormat();
  const [params, setParams] = useSearchParams();

  const search = params.get("search") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const {
    selectedInvoice,
    detailsLoading,
    invoices = [],
    loading,
    totalPages = 1,
    totalInvoices = 0,
    actionLoading,
  } = useSelector((state) => state.saleInvoice || {});

  const products = useSelector((state) => state.product?.products || []);
  const customers = useSelector((state) => state.customers?.customers || []);

  const preferences = useSelector(
    (state) => state.businessSettings?.settings?.systemPreferences || {},
  );

  const [showViewModal, setShowViewModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [refresh, setRefresh] = useState(0);

  const { items, discountAmount, taxAmount, paidAmount } = formData;

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );

  const grandTotal = Math.max(
    0,
    subtotal - Number(discountAmount || 0) + Number(taxAmount || 0),
  );

  const remainingBalance = Math.max(0, grandTotal - Number(paidAmount || 0));

  useEffect(() => {
    dispatch(getCustomerList({ limit: "all", status: "active" }));
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        getAllSaleInvoices({
          page,
          search: search.trim(),
          sortBy: "createdAt",
          sortOrder: "desc",
          period: preferences.defaultPeriod || "all",
          ...(preferences.defaultPeriod === "custom" && {
            startDate: String(preferences.customStartDate || "").slice(0, 10),
            endDate: String(preferences.customEndDate || "").slice(0, 10),
          }),
        }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [
    dispatch,
    page,
    search,
    preferences.defaultPeriod,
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

  const updateParams = (key, value) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set(key, String(value));
        return next;
      },
      { replace: true },
    );
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddItem = (product) => {
    const id = String(product.productId || product.id || product._id);

    setFormData((prev) => ({
      ...prev,
      items: prev.items.some((item) => String(item.productId) === id)
        ? prev.items.map((item) =>
            String(item.productId) === id
              ? { ...item, quantity: Number(item.quantity || 0) + 1 }
              : item,
          )
        : [...prev.items, { ...product, productId: id, quantity: 1 }],
    }));

    setSearchQuery("");
  };

  const handleQtyChange = (id, quantity) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        String(item.productId) === String(id)
          ? { ...item, quantity: Math.max(1, Number(quantity) || 1) }
          : item,
      ),
    }));
  };

  const handleRemoveItem = (id) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => String(item.productId) !== String(id)),
    }));
  };

  const openAddModal = () => {
    setFormData({
      ...initialForm,
      date: new Date().toISOString().split("T")[0],
      customerDetails: { ...initialForm.customerDetails },
      prescriberDetails: { ...initialForm.prescriberDetails },
      items: [],
    });
    setSearchQuery("");
    setIsOpen(true);
  };

  const handleSubmit = async () => {
    await dispatch(
      createSaleInvoice({
        customer: formData.party,
        customerDetails: formData.customerDetails,
        prescriberDetails: formData.prescriberDetails,
        invoiceDate: formData.date,
        items: items.map((item) => ({
          product: item.productId,
          productName: item.name,
          quantity: Number(item.quantity),
          price: Number(item.price),
          total: Number(item.price) * Number(item.quantity),
        })),
        subtotal,
        discountAmount: Number(discountAmount || 0),
        taxAmount: Number(taxAmount || 0),
        grandTotal,
        paidAmount: Number(paidAmount || 0),
        remainingAmount: remainingBalance,
        notes: formData.notes,
      }),
    ).unwrap();

    if (page !== 1) updateParams("page", 1);
    else setRefresh((prev) => prev + 1);
  };

  const handleViewInvoice = async (id) => {
    dispatch(clearSelectedInvoice());
    setShowViewModal(true);

    try {
      await dispatch(getSaleInvoiceById(id)).unwrap();
    } catch (error) {
      console.log("Invoice Fetch Failed:", error);
      setShowViewModal(false);
    }
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    dispatch(clearSelectedInvoice());
  };

  const sampleProducts = products.map((p) => ({
    id: p._id,
    productId: p._id,
    name: p.name || "",
    genericName: p.genericName || "",
    sku: p.sku || "",
    barcode: p.barcode || "",
    dosageForm: p.dosageForm || "",
    strength: p.strength || "",
    unitsPerStrip: Number(p.unitsPerStrip || 0),
    mainCategories: p.mainCategories || "OTC",
    formula: p.formula || p.genericName || "",
    therapeuticClass: p.therapeuticClass || "",
    category: p.category || null,
    packaging: p.packaging || {},
    stripsPerBox: Number(p.stripsPerBox || 0),
    tabletsPerStrip: Number(p.tabletsPerStrip || 0),
    purchasePrice: Number(p.purchasePrice || 0),
    salePrice: Number(p.salePrice ?? p.price ?? 0),
    price: Number(p.salePrice ?? p.price ?? 0),
    openingStock: Number(p.openingStock || 0),
  }));

  const startIndex = totalInvoices
    ? (page - 1) * Number(preferences.paginationLimit || 10) + 1
    : 0;

  const endIndex = Math.min(
    (page - 1) * Number(preferences.paginationLimit || 10) + invoices.length,
    totalInvoices,
  );

  return (
    <div className="flex min-h-screen bg-[#F4FBF7] p-4 font-sans text-slate-800 sm:p-6">
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Green Pharmacy Banner Header */}
        <div className="mb-5 overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 p-4 text-white shadow-md sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Receipt className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold tracking-tight sm:text-xl">
                    Sales &amp; Invoices
                  </h1>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                    Pharmacy POS
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-emerald-100">
                  Manage customer invoices, prescriptions, and sales
                  transactions.
                </p>
              </div>
            </div>

            <button
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-50 active:scale-[0.99]"
            >
              <Plus className="h-4 w-4 text-green-600" /> New Sale
            </button>
          </div>
        </div>

        {/* Main Card Container */}
        <div className="min-w-0 overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
          {/* Search & Counter Toolbar */}
          <div className="flex flex-col gap-3 border-b border-emerald-100/80 bg-gradient-to-r from-emerald-50/50 to-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
              <input
                value={search}
                onChange={(e) =>
                  setParams(
                    { search: e.target.value, page: "1" },
                    { replace: true },
                  )
                }
                placeholder="Search invoice # or customer..."
                className="w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                Total Invoices: {totalInvoices}
              </span>
            </div>
          </div>

          {/* Data Table */}
          <div className="w-full overflow-x-auto">
            <div className="relative">
              <table className="w-full table-auto text-left text-xs text-slate-600">
                <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3">Invoice</th>
                    <th className="whitespace-nowrap px-4 py-3">Date</th>
                    <th className="whitespace-nowrap px-4 py-3">Customer</th>
                    <th className="whitespace-nowrap px-4 py-3">Total (Rs.)</th>
                    <th className="whitespace-nowrap px-4 py-3">Status</th>
                    <th className="whitespace-nowrap px-4 py-3 text-center">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-50">
                  {invoices.length === 0 && loading ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                          <span className="font-medium">
                            Loading sale invoices...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : invoices.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-4 py-10 text-center text-slate-400"
                      >
                        <div className="flex flex-col items-center justify-center gap-1.5">
                          <Receipt className="h-7 w-7 text-emerald-300" />
                          <p className="text-xs font-semibold text-slate-600">
                            No sale invoices found
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Click &ldquo;New Sale&rdquo; to create your first
                            pharmacy invoice.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    invoices.map((inv) => {
                      const status =
                        inv.paymentStatus === "paid"
                          ? "Paid"
                          : inv.paymentStatus === "partial"
                            ? "Partial"
                            : "Unpaid";

                      return (
                        <tr
                          key={inv._id}
                          className="transition-colors duration-150 hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-4 py-3">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/80">
                              {inv.invoiceNumber}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-emerald-600/70" />
                              {formatDate(inv.invoiceDate || inv.createdAt)}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-800">
                            <span className="inline-flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-emerald-600/70" />
                              {inv.customer?.name ||
                                inv.customerDetails?.name ||
                                "Walk-in Customer"}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800">
                            Rs.{" "}
                            {Number(inv.grandTotal || 0).toLocaleString(
                              "en-PK",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              },
                            )}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${
                                status === "Paid"
                                  ? "bg-green-100 text-green-800 ring-green-300"
                                  : status === "Partial"
                                    ? "bg-amber-50 text-amber-700 ring-amber-200"
                                    : "bg-rose-50 text-rose-700 ring-rose-200"
                              }`}
                            >
                              {status === "Paid" ? (
                                <CheckCircle2 className="h-3 w-3 text-green-600" />
                              ) : status === "Partial" ? (
                                <Clock className="h-3 w-3 text-amber-600" />
                              ) : (
                                <AlertCircle className="h-3 w-3 text-rose-600" />
                              )}
                              {status}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-center">
                            <button
                              onClick={() => handleViewInvoice(inv._id)}
                              title="View Invoice"
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/60 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100"
                            >
                              <Eye size={14} />
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>

              {loading && invoices.length > 0 && (
                <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/95 px-3 py-1 text-[10px] font-semibold text-emerald-700 shadow-sm">
                  <Loader2 className="h-3 w-3 animate-spin text-emerald-600" />
                  Updating...
                </div>
              )}
            </div>
          </div>

          <Pagination
            totalItems={totalInvoices}
            startIndex={startIndex}
            currentItemsCount={endIndex - startIndex + 1}
            currentPage={page}
            totalPages={totalPages || 1}
            onPageChange={(newPage) => updateParams("page", newPage)}
            loading={loading}
          />
        </div>
      </div>

      <InvoiceForm
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setFormData(initialForm);
          setSearchQuery("");
        }}
        onSubmit={handleSubmit}
        title="Create a sale"
        subtitle="Add products and post your invoice."
        submitButtonText={actionLoading ? "Saving..." : "Post sale"}
        partyTypeLabel="Customer"
        partyOptions={customers}
        formData={formData}
        onFieldChange={handleFieldChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sampleProducts={sampleProducts}
        onAddItem={handleAddItem}
        onQtyChange={handleQtyChange}
        onRemoveItem={handleRemoveItem}
        subtotal={subtotal}
        grandTotal={grandTotal}
        remainingBalance={remainingBalance}
      />

      {showViewModal && (
        <ViewInvoiceModal
          isOpen={showViewModal}
          invoice={selectedInvoice}
          loading={detailsLoading}
          onClose={closeViewModal}
          title="Sales invoice"
        />
      )}
    </div>
  );
}
