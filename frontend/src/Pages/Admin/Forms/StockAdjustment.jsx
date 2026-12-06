import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  SlidersHorizontal,
  ArrowUpCircle,
  ArrowDownCircle,
  Package,
  Hash,
  FileText,
  StickyNote,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { getAllProducts } from "../../../StoreAndHooks/slices/productSlice";

export default function StockAdjustmentModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  productsList = [],
  title = "Adjust stock",
  description = "Every adjustment is recorded in stock movement history.",
  submitText = "Post adjustment",
}) {
  const dispatch = useDispatch();

  const { allProducts: products = [], allProductsLoading: loading = false } =
    useSelector((state) => state.product || {});

  const [formData, setFormData] = useState({
    productId: "",
    adjustmentType: "Increase",
    quantity: "",
    reason: "",
    notes: "",
  });

  useEffect(() => {
    if (isOpen) {
      dispatch(
        getAllProducts({
          page: 1,
          limit: "all",
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      );
    }
  }, [dispatch, isOpen]);

  const availableProducts = useMemo(() => {
    const list = products.length ? products : productsList;
    return list || [];
  }, [products, productsList]);

  useEffect(() => {
    if (!isOpen) return;

    setFormData({
      productId:
        initialData?.productId?._id ||
        initialData?.productId?.id ||
        initialData?.productId ||
        availableProducts[0]?._id ||
        availableProducts[0]?.id ||
        "",
      adjustmentType: initialData?.adjustmentType || "Increase",
      quantity: initialData?.quantity || "",
      reason: initialData?.reason || "",
      notes: initialData?.notes || "",
    });
  }, [initialData, isOpen, availableProducts]);

  const selectedProduct = availableProducts.find(
    (product) =>
      String(product._id || product.id) === String(formData.productId),
  );

  const isIncrease = formData.adjustmentType === "Increase";
  const qtyNum = Math.max(0, Number(formData.quantity) || 0);

  const currentStock = Number(
    selectedProduct?.openingStock ??
      selectedProduct?.stock ??
      selectedProduct?.quantity ??
      0,
  );

  const projectedStock = isIncrease
    ? currentStock + qtyNum
    : currentStock - qtyNum;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.productId || !formData.quantity || qtyNum <= 0) {
      return;
    }

    if (!isIncrease && qtyNum > currentStock) {
      return;
    }

    onSubmit({
      ...formData,
      quantity: qtyNum,
    });
  };

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15";

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30">
                <SlidersHorizontal size={16} />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold tracking-tight">
                  {title}
                </h2>
                <p className="mt-0.5 truncate text-[10px] text-emerald-100">
                  {description}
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

        <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
          <form
            id="stock-adjust-form"
            onSubmit={handleSubmit}
            className="space-y-3 text-xs"
          >
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Stock & Quantity Details
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Required *
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Product <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Package
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <select
                      required
                      value={formData.productId}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          productId: e.target.value,
                        }))
                      }
                      className={`${inputClass} truncate pr-7 font-medium`}
                    >
                      <option value="">Select product...</option>
                      {availableProducts.map((product) => {
                        const id = product._id || product.id;
                        const stock =
                          product.openingStock ??
                          product.stock ??
                          product.quantity ??
                          0;

                        return (
                          <option key={id} value={id}>
                            {product.name} · {stock} in stock
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  {loading && (
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-emerald-600">
                      <Loader2 size={11} className="animate-spin" />
                      Loading products...
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Adjustment type
                  </label>
                  <div className="relative">
                    {isIncrease ? (
                      <ArrowUpCircle
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-green-600"
                      />
                    ) : (
                      <ArrowDownCircle
                        size={14}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-rose-500"
                      />
                    )}
                    <select
                      value={formData.adjustmentType}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          adjustmentType: e.target.value,
                        }))
                      }
                      className={`${inputClass} font-medium`}
                    >
                      <option value="Increase">Increase (+)</option>
                      <option value="Decrease">Decrease (-)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Quantity <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      placeholder="Enter quantity..."
                      value={formData.quantity}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          quantity: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  {!isIncrease && qtyNum > currentStock && selectedProduct && (
                    <p className="mt-1 text-[10px] text-rose-600">
                      Quantity cannot exceed current stock.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 to-white p-3.5 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Audit & Reference Info
                </span>
                <span className="text-[10px] font-medium text-slate-400">
                  Optional
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Reason
                  </label>
                  <div className="relative">
                    <FileText
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      placeholder="e.g. Expired batch, Damaged strip"
                      value={formData.reason}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          reason: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Notes
                  </label>
                  <div className="relative">
                    <StickyNote
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      placeholder="Enter additional notes..."
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          notes: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            {selectedProduct && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-green-50 px-3.5 py-2.5 shadow-sm">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-800">
                    {selectedProduct.name}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Current Stock:{" "}
                    <strong className="font-mono text-slate-700">
                      {currentStock}
                    </strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      isIncrease
                        ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                        : "bg-rose-100 text-rose-700 ring-1 ring-rose-200"
                    }`}
                  >
                    {isIncrease ? "+" : "-"}
                    {qtyNum}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-green-800 shadow-sm">
                    <CheckCircle2 size={12} className="text-emerald-600" />
                    New: {projectedStock}
                  </span>
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="stock-adjust-form"
            disabled={
              loading ||
              !formData.productId ||
              !formData.quantity ||
              qtyNum <= 0 ||
              (!isIncrease && qtyNum > currentStock)
            }
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitText}
          </button>
        </div>
      </div>
    </div>
  );
}
