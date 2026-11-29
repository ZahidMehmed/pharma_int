import React from "react";
import { useSelector } from "react-redux";
import {
  X,
  Pill,
  FlaskConical,
  Barcode,
  Hash,
  Calendar,
  Package,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Layers,
  Building2,
  Scale,
  TrendingUp,
  FileText,
  ImageOff,
  Stethoscope,
} from "lucide-react";

const getName = (val) => (typeof val === "object" ? val?.name : val) || "-";

const formatExpiry = (dateVal) => {
  if (!dateVal) return { label: "Not specified", status: "none" };
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime()))
    return { label: "Not specified", status: "none" };

  const diffDays = Math.ceil((parsed - new Date()) / 86400000);
  const label = parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  if (diffDays < 0) return { label: `${label} (Expired)`, status: "expired" };
  if (diffDays <= 60)
    return { label: `${label} (${diffDays}d left)`, status: "soon" };
  return { label, status: "valid" };
};

const getItemPackSummary = (product) => {
  const form = product?.dosageForm || "Medicine";
  const isStrip = form === "Tablet" || form === "Capsule";

  if (isStrip) {
    const count = Number(product?.unitsPerStrip || product?.packSize || 0);
    const mainText =
      count > 0 ? `${count} ${form.toLowerCase()}s / strip` : "Not specified";
    return {
      title: `Per Strip (${form})`,
      mainText,
      note: product?.packNotes || "",
    };
  }

  const size = String(product?.packSize || "").trim();
  const unit = String(product?.packUnit || "").trim();
  const mainText = size || unit ? `${size} ${unit}`.trim() : "Not specified";
  return {
    title: `Per ${form} Info`,
    mainText,
    note: product?.packNotes || "",
  };
};

export default function ViewProductModal({ product, onClose, onEdit }) {
  const currency =
    useSelector(
      (s) => s.businessSettings?.settings?.businessDetails?.currency,
    ) || "PKR";

  if (!product) return null;

  const isActive =
    typeof product.isActive === "boolean"
      ? product.isActive
      : String(product.status || "Active").toLowerCase() === "active";

  const stock = Number(product.openingStock ?? product.stock ?? 0);
  const minStock = Number(product.minimumStock ?? 0);
  const isOut = stock <= 0;
  const isLow = !isOut && minStock > 0 && stock <= minStock;

  const purchasePrice = Number(product.purchasePrice || 0);
  const salePrice = Number(product.salePrice || 0);
  const profit = salePrice - purchasePrice;
  const margin =
    purchasePrice > 0 ? ((profit / purchasePrice) * 100).toFixed(1) : null;

  const expiry = formatExpiry(product.expiryDate);
  const packInfo = getItemPackSummary(product);

  const stockBadge = isOut
    ? {
        cls: "bg-rose-50 text-rose-700 ring-rose-200",
        Icon: AlertTriangle,
        text: "Out of Stock",
      }
    : isLow
      ? {
          cls: "bg-amber-50 text-amber-700 ring-amber-200",
          Icon: AlertTriangle,
          text: "Low Stock",
        }
      : {
          cls: "bg-green-100 text-green-800 ring-green-300",
          Icon: CheckCircle2,
          text: "In Stock",
        };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-3 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30">
              <Pill size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                  Medicine Details
                </span>
                {product.dosageForm && (
                  <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                    {product.dosageForm}
                  </span>
                )}
                {product.strength && (
                  <span className="rounded bg-emerald-950/25 px-2 py-0.5 font-mono text-[10px] font-semibold">
                    {product.strength}
                  </span>
                )}
              </div>
              <h2 className="truncate text-sm font-bold sm:text-base">
                {product.name || "Untitled Medicine"}
              </h2>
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

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3.5 overflow-y-auto p-4 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-emerald-200/80 bg-white p-3 shadow-sm">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name || "Medicine"}
                  className="h-full w-full rounded-xl object-contain"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-400">
                  <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
                    <ImageOff size={20} />
                  </div>
                  <span className="text-xs font-medium">No Image</span>
                </div>
              )}
              <span
                className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${
                  isActive
                    ? "bg-green-100 text-green-800 ring-green-300"
                    : "bg-slate-100 text-slate-600 ring-slate-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-green-600" : "bg-slate-400"}`}
                />
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="rounded-xl border border-emerald-200/80 bg-white p-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Current Stock
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${stockBadge.cls}`}
                >
                  <stockBadge.Icon size={10} />
                  {stockBadge.text}
                </span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <div className="flex items-baseline gap-1.5">
                  <span
                    className={`text-2xl font-extrabold ${
                      isOut
                        ? "text-rose-600"
                        : isLow
                          ? "text-amber-600"
                          : "text-emerald-700"
                    }`}
                  >
                    {stock}
                  </span>
                  <span className="text-xs text-slate-500">items</span>
                </div>
                <span className="text-[10px] text-slate-500">
                  Min: <strong className="text-slate-700">{minStock}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 md:col-span-8">
            <div className="rounded-xl border border-emerald-200/80 bg-white p-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    {packInfo.title}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-slate-800">
                    {packInfo.mainText}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                  Per-item info
                </span>
              </div>
              {packInfo.note && (
                <p className="mt-1.5 rounded-lg bg-emerald-50/40 px-2.5 py-1.5 text-[11px] text-slate-600">
                  {packInfo.note}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Clinical & Identification
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2 sm:col-span-2">
                  <p className="flex items-center gap-1 mb-0 text-[10px] text-slate-500">
                    <FlaskConical size={11} className="text-emerald-600" />
                    Generic Name / Formula
                  </p>
                  <p className=" text-xs font-bold text-slate-800">
                    {product.genericName || getName(product.category)}
                  </p>
                  <p className="flex items-center gap-1 mb-0 text-[10px] text-slate-500">
                    <Stethoscope size={11} className="text-emerald-600" />
                    Therapeutic Class
                  </p>
                  <p className=" text-xs font-bold text-slate-800">
                    {product?.category?.therapeuticClass ||
                      getName(product.category)}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                  <p className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Hash size={11} className="text-emerald-600" />
                    SKU Code
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-bold text-slate-800">
                    {product.sku || "-"}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                  <p className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Barcode size={11} className="text-emerald-600" />
                    Barcode
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-slate-700">
                    {product.barcode || "-"}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                  <p className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Package size={11} className="text-emerald-600" />
                    Batch Number
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-slate-800">
                    {product.batchNumber || "-"}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                  <p className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Calendar size={11} className="text-emerald-600" />
                    Expiry Date
                  </p>
                  <p
                    className={`mt-0.5 text-xs font-semibold ${
                      expiry.status === "expired"
                        ? "text-rose-600"
                        : expiry.status === "soon"
                          ? "text-amber-600"
                          : "text-slate-800"
                    }`}
                  >
                    {expiry.label}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 to-white p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Pricing & Margin
                </span>
                {margin !== null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                    <TrendingUp size={10} />
                    {margin}% Margin
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-emerald-100 bg-white px-2.5 py-2">
                  <p className="text-[10px] text-slate-500">Purchase</p>
                  <p className="mt-0.5 text-xs font-bold text-slate-800 sm:text-sm">
                    {currency} {purchasePrice.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-2.5 py-2">
                  <p className="text-[10px] font-semibold text-emerald-700">
                    Sale
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-green-800 sm:text-sm">
                    {currency} {salePrice.toFixed(2)}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-100 bg-white px-2.5 py-2">
                  <p className="text-[10px] text-slate-500">Profit</p>
                  <p
                    className={`mt-0.5 text-xs font-bold sm:text-sm ${profit >= 0 ? "text-emerald-700" : "text-rose-600"}`}
                  >
                    {currency} {profit.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2 shadow-sm">
                <p className="flex items-center gap-1 text-[10px] text-slate-500">
                  <Layers size={11} className="text-emerald-600" />
                  Form
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
                  {product.dosageForm || "-"}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2 shadow-sm">
                <p className="flex items-center gap-1 text-[10px] text-slate-500">
                  <Building2 size={11} className="text-emerald-600" />
                  Company
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
                  {getName(product.brand)}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2 shadow-sm">
                <p className="flex items-center gap-1 text-[10px] text-slate-500">
                  <Scale size={11} className="text-emerald-600" />
                  Unit
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
                  {getName(product.unit)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                <FileText size={11} className="text-emerald-600" />
                Notes / Description
              </p>
              <p className="mt-1 max-h-16 overflow-y-auto rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-1.5 text-xs text-slate-700">
                {product.description || "No description available."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-2.5 sm:px-5">
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(product);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
            >
              <Edit3 size={13} />
              Edit Record
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
