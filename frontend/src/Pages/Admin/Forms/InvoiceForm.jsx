import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Receipt,
  ShoppingCart,
  Package,
  Stethoscope,
  FlaskConical,
  ShieldAlert,
} from "lucide-react";
import { useSelector } from "react-redux";

const STRIP_DOSAGE_FORMS = ["tablet", "capsule"];

export default function InvoiceForm({
  isOpen,
  onClose,
  onSubmit,
  title = "Create invoice",
  subtitle = "Add products, confirm payment, and post your invoice.",
  submitButtonText = "Save invoice",
  partyTypeLabel = "Customer",
  partyOptions = [],
  formData,
  onFieldChange,
  searchQuery = "",
  onSearchChange,
  sampleProducts = [],
  onAddItem,
  onQtyChange,
  onRemoveItem,
  subtotal = 0,
}) {
  const settings = useSelector(
    (state) => state.businessSettings?.settings || {},
  );

  const business = settings.businessDetails || {};
  const taxSettings = settings.invoicePreferences?.tax || {};
  const currency = business.currency || "PKR";

  const globalTaxRate = Math.max(
    0,
    Number(
      typeof taxSettings === "object"
        ? (taxSettings.rate ??
            taxSettings.taxRate ??
            taxSettings.percentage ??
            taxSettings.value ??
            0)
        : taxSettings,
    ) || 0,
  );

  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [itemPackaging, setItemPackaging] = useState({});
  const timer = useRef(null);

  const isPurchase =
    ["distributor", "supplier"].includes(partyTypeLabel.toLowerCase()) ||
    title.toLowerCase().includes("purchase");

  const customerDetails = formData.customerDetails || {};
  const prescriberDetails = formData.prescriberDetails || {};

  const regulatoryLevel = isPurchase
    ? 0
    : (formData.items || []).reduce((level, item) => {
        const category = String(item.mainCategories || "OTC")
          .trim()
          .toLowerCase()
          .replace(/_/g, "-");

        const itemLevel =
          category === "controlled-narcotic" ? 2 : category === "pom" ? 1 : 0;

        return Math.max(level, itemLevel);
      }, 0);

  const isPom = regulatoryLevel >= 1;
  const isControlled = regulatoryLevel >= 2;

  const discount = Math.max(0, Number(formData.discountAmount) || 0);
  const taxableAmount = Math.max(0, Number(subtotal) - discount);
  const taxAmount = Math.max(0, Number(formData.taxAmount) || 0);

  const currentTaxRate = taxableAmount
    ? Number(((taxAmount / taxableAmount) * 100).toFixed(2))
    : 0;

  const total = taxableAmount + taxAmount;
  const paid = Math.max(0, Number(formData.paidAmount) || 0);
  const balance = Math.max(0, total - paid);

  const money = (value) => Number(value || 0).toFixed(2);

  const getItemId = (item) =>
    String(item?.productId || item?.product || item?.id || item?._id || "");

  const isStripMedicine = (item) =>
    STRIP_DOSAGE_FORMS.includes(
      String(item?.dosageForm || "")
        .trim()
        .toLowerCase(),
    );

  const getFormulaText = (product) =>
    product?.formula ||
    product?.genericName ||
    product?.category?.formula ||
    "";

  const getTherapeuticClassText = (product) =>
    product?.therapeuticClass ||
    product?.category?.therapeuticClass ||
    (typeof product?.category === "object" ? product?.category?.name : "") ||
    "";

  const getCurrentStock = (product) =>
    Number(product?.openingStock ?? product?.stock ?? 0);

  const getDefaultPackState = (product) => {
    const stripsPerBox = Number(
      product?.packaging?.stripsPerBox ?? product?.stripsPerBox ?? 0,
    );

    const unitsPerStrip = Number(
      product?.packaging?.unitsPerStrip ??
        product?.unitsPerStrip ??
        product?.tabletsPerStrip ??
        0,
    );

    return {
      boxes: 0,
      strips: stripsPerBox === 0 && unitsPerStrip === 0 ? 1 : 0,
      stripsPerBox,
      unitsPerStrip,
      looseUnits: 0,
    };
  };

  const computeTotalUnitsFromPack = (pack) => {
    const boxes = Math.max(0, Number(pack.boxes) || 0);
    const strips = Math.max(0, Number(pack.strips) || 0);
    const stripsPerBox = Math.max(0, Number(pack.stripsPerBox) || 0);
    const unitsPerStrip = Math.max(0, Number(pack.unitsPerStrip) || 0);
    const looseUnits = Math.max(0, Number(pack.looseUnits) || 0);

    if (stripsPerBox > 0 && unitsPerStrip > 0) {
      return (
        boxes * stripsPerBox * unitsPerStrip +
        strips * unitsPerStrip +
        looseUnits
      );
    }

    const totalStrips = boxes * stripsPerBox + strips;

    return unitsPerStrip > 0
      ? totalStrips * unitsPerStrip + looseUnits
      : boxes + strips + looseUnits;
  };

  const getProductPrice = (product) => {
    return (
      Number(
        isPurchase
          ? (product.purchasePrice ?? product.price)
          : (product.salePrice ?? product.price),
      ) || 0
    );
  };

  const updateDetails = (field, value) => {
    onFieldChange(field, value);
  };

  const updateCustomer = (field, value) => {
    updateDetails("customerDetails", {
      ...customerDetails,
      [field]: value,
    });
  };

  const updatePrescriber = (field, value) => {
    updateDetails("prescriberDetails", {
      ...prescriberDetails,
      [field]: value,
    });
  };

  const getErrorMessage = (error) => {
    if (typeof error === "string") return error;

    const data =
      error?.response?.data || error?.data || error?.payload || error;

    if (Array.isArray(data?.errors)) {
      return data.errors
        .map((item) => item.message || item.msg || item)
        .join(", ");
    }

    if (data?.errors && typeof data.errors === "object") {
      return Object.values(data.errors)
        .map((item) =>
          typeof item === "string" ? item : item?.message || String(item),
        )
        .join(", ");
    }

    return (
      data?.message ||
      data?.error ||
      error?.message ||
      "Something went wrong. Please try again."
    );
  };

  useEffect(() => {
    if (!isOpen) return;

    clearTimeout(timer.current);
    setFeedback(null);
    setSubmitting(false);
    setItemPackaging({});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const amount = Number(((taxableAmount * globalTaxRate) / 100).toFixed(2));

    onFieldChange("taxAmount", amount);
  }, [isOpen, taxableAmount, globalTaxRate]);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  if (!isOpen) return null;

  const handleSelectProduct = (product) => {
    const id = getItemId(product);
    const defaultPack = getDefaultPackState(product);

    if (id && isStripMedicine(product)) {
      setItemPackaging((prev) => ({
        ...prev,
        [id]: defaultPack,
      }));
    }

    onAddItem({
      ...product,
      price: getProductPrice(product),
      formula: getFormulaText(product),
      therapeuticClass: getTherapeuticClassText(product),
      currentStock: getCurrentStock(product),
      purchasePackaging: isStripMedicine(product) ? defaultPack : undefined,
    });
  };

  const handlePackFieldChange = (item, key, rawValue) => {
    const id = getItemId(item);
    const currentPack = itemPackaging[id] || getDefaultPackState(item);

    const nextPack = {
      ...currentPack,
      [key]: Math.max(0, Number(rawValue) || 0),
    };

    setItemPackaging((prev) => ({
      ...prev,
      [id]: nextPack,
    }));

    onQtyChange(id, Math.max(1, computeTotalUnitsFromPack(nextPack)), nextPack);
  };

  const handleRemoveProductItem = (id) => {
    setItemPackaging((prev) => {
      const next = { ...prev };
      delete next[String(id)];
      return next;
    });

    onRemoveItem(id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting || feedback?.type === "success") return;

    if (!formData.items?.length) {
      setFeedback({
        type: "error",
        message: "Please add at least one medicine.",
      });
      return;
    }

    if (!isPurchase) {
      if (isControlled && !customerDetails.contact?.trim()) {
        setFeedback({
          type: "error",
          message: "Customer contact is required.",
        });
        return;
      }

      if (isControlled && !customerDetails.cnic?.trim()) {
        setFeedback({
          type: "error",
          message: "National ID card number is required.",
        });
        return;
      }

      if (isPom && !prescriberDetails.doctorName?.trim()) {
        setFeedback({ type: "error", message: "Doctor name is required." });
        return;
      }

      if (isPom && !prescriberDetails.clinicName?.trim()) {
        setFeedback({ type: "error", message: "Clinic name is required." });
        return;
      }

      if (isPom && !prescriberDetails.contact?.trim()) {
        setFeedback({ type: "error", message: "Doctor contact is required." });
        return;
      }
    }

    clearTimeout(timer.current);
    setFeedback(null);
    setSubmitting(true);

    try {
      await onSubmit(e);

      setFeedback({
        type: "success",
        message: `${isPurchase ? "Purchase" : "Sale"} invoice saved successfully!`,
      });

      timer.current = setTimeout(() => {
        setFeedback(null);
        onClose();
      }, 2000);
    } catch (error) {
      setFeedback({
        type: "error",
        message: getErrorMessage(error),
      });

      timer.current = setTimeout(() => setFeedback(null), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "h-9 w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 px-3 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-50 disabled:opacity-70";

  const labelClass = "mb-1.5 block text-[11px] font-semibold text-slate-700";

  const detailInput = (
    label,
    value,
    onChange,
    required = false,
    placeholder = "",
  ) => (
    <div>
      <label className={labelClass}>
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <input
        value={value || ""}
        disabled={submitting}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        className={fieldClass}
      />
    </div>
  );

  const categoryLabel = (value) => {
    const category = String(value || "OTC").toLowerCase();

    if (category === "pom") return "POM";
    if (category === "controlled-narcotic") return "Controlled-Narcotic";
    return "OTC";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-950/60 p-2 backdrop-blur-sm sm:p-4">
      <div className="relative flex max-h-[95dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white sm:px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30">
              <Receipt size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold">{title}</h4>
              <p className="text-[10px] text-emerald-100">{subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-xl bg-white/10 p-1.5 transition hover:bg-white/20 disabled:opacity-40"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {feedback && (
            <div
              role="alert"
              className={`absolute left-1/2 top-16 z-30 flex w-[calc(100%-24px)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-xl ${
                feedback.type === "success"
                  ? "border-emerald-300 text-emerald-700"
                  : "border-rose-200 text-rose-600"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertCircle size={18} />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold">
                  {feedback.type === "success" ? "Success" : "Error"}
                </p>
                <p className="mt-0.5 text-[11px]">{feedback.message}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  clearTimeout(timer.current);
                  setFeedback(null);
                }}
              >
                <X size={15} />
              </button>
            </div>
          )}

          <form
            id="invoice-form"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-3.5 lg:grid-cols-12"
          >
            <div className="space-y-3.5 lg:col-span-8">
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-emerald-200/80 bg-white p-3.5 shadow-sm sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{partyTypeLabel}</label>
                  <select
                    value={formData.party || ""}
                    disabled={submitting}
                    onChange={(e) => onFieldChange("party", e.target.value)}
                    className={fieldClass}
                  >
                    <option value="">Select {partyTypeLabel}</option>
                    {partyOptions.map((opt, idx) => {
                      const value =
                        typeof opt === "object" ? opt.value || opt._id : opt;
                      const label =
                        typeof opt === "object"
                          ? `${opt.company_name || opt.name || ""}${opt.distributor_name ? ` (${opt.distributor_name})` : ""}${opt.branch_number ? ` · ${opt.branch_number}` : ""}`
                          : opt;

                      return (
                        <option key={value || idx} value={value || ""}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Invoice date</label>
                  <input
                    type="date"
                    value={formData.date || ""}
                    disabled={submitting}
                    onChange={(e) => onFieldChange("date", e.target.value)}
                    className={fieldClass}
                  />
                </div>
              </div>

              {!isPurchase && (
                <div className="space-y-3 rounded-xl border border-emerald-200/80 bg-white p-3.5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Stethoscope size={15} className="text-emerald-600" />
                    <h4 className="text-xs font-bold text-slate-800">
                      Customer & prescription information
                    </h4>
                    <span className="ml-auto rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                      {regulatoryLevel === 2
                        ? "Controlled-Narcotic"
                        : regulatoryLevel === 1
                          ? "POM"
                          : "OTC"}
                    </span>
                  </div>

                  {!formData.items?.length && (
                    <p className="text-[10px] text-slate-400">
                      Select a medicine to display its required customer
                      information.
                    </p>
                  )}

                  {formData.items?.length > 0 && (
                    <>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {detailInput(
                          "Customer name",
                          customerDetails.name,
                          (v) => updateCustomer("name", v),
                          true,
                        )}

                        {isControlled &&
                          detailInput(
                            "Customer contact",
                            customerDetails.contact,
                            (v) => updateCustomer("contact", v),
                            true,
                          )}

                        {isControlled &&
                          detailInput(
                            "National ID / CNIC",
                            customerDetails.cnic,
                            (v) => updateCustomer("cnic", v),
                            true,
                          )}
                      </div>

                      {isPom && (
                        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3">
                          <div className="flex items-center gap-2">
                            <Stethoscope
                              size={14}
                              className="text-emerald-700"
                            />
                            <p className="text-[11px] font-bold text-emerald-800">
                              Prescribing doctor information
                            </p>
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {detailInput(
                              "Doctor name",
                              prescriberDetails.doctorName,
                              (v) => updatePrescriber("doctorName", v),
                              true,
                            )}

                            {detailInput(
                              "Clinic name",
                              prescriberDetails.clinicName,
                              (v) => updatePrescriber("clinicName", v),
                              true,
                            )}

                            {detailInput(
                              "Doctor contact",
                              prescriberDetails.contact,
                              (v) => updatePrescriber("contact", v),
                              true,
                            )}
                          </div>
                        </div>
                      )}

                      {isControlled && (
                        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-[10px] text-amber-800">
                          <ShieldAlert size={14} />
                          Controlled-Narcotic medicine requires complete
                          customer and prescriber information.
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              <div className="space-y-3 rounded-xl border border-emerald-200/80 bg-white p-3.5 shadow-sm">
                <div className="flex items-center gap-2">
                  <ShoppingCart size={15} className="text-emerald-600" />
                  <h4 className="text-xs font-bold text-slate-800">
                    Medicine items
                  </h4>
                  <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                    {formData.items?.length || 0} Items
                  </span>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search medicine name, formula, SKU, or barcode..."
                    value={searchQuery}
                    disabled={submitting}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className={fieldClass}
                  />

                  {searchQuery && (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border border-emerald-200 bg-white shadow-xl">
                      {sampleProducts.length > 0 ? (
                        sampleProducts.map((product) => {
                          const formula = getFormulaText(product);
                          const therapeuticClass =
                            getTherapeuticClassText(product);

                          return (
                            <button
                              type="button"
                              key={product.id || product._id}
                              disabled={submitting}
                              onClick={() => handleSelectProduct(product)}
                              className="flex w-full items-center justify-between gap-3 border-b border-emerald-100 px-3 py-2.5 text-left transition last:border-0 hover:bg-emerald-50"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-slate-800">
                                  {product.name}
                                </p>

                                <p className="mt-1 text-[10px] text-slate-500">
                                  {product.sku || "No SKU"} ·{" "}
                                  {product.dosageForm || "N/A"} ·{" "}
                                  {product.strength || "No strength"}
                                </p>

                                <p className="mt-1 text-[10px] text-emerald-700">
                                  {categoryLabel(product.mainCategories)} ·{" "}
                                  {product.unitsPerStrip || 0} units/strip
                                </p>

                                {(formula || therapeuticClass) && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[10px]">
                                    {formula && (
                                      <span className="inline-flex items-center gap-1 text-emerald-700">
                                        <FlaskConical size={11} />
                                        {formula}
                                      </span>
                                    )}

                                    {therapeuticClass && (
                                      <span className="inline-flex items-center gap-1 text-slate-600">
                                        <Stethoscope size={11} />
                                        {therapeuticClass}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="shrink-0 text-right">
                                <p className="text-xs font-bold text-emerald-700">
                                  {currency} {money(getProductPrice(product))}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  Stock: {getCurrentStock(product)}
                                </p>
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <p className="p-3 text-center text-xs text-slate-400">
                          No medicines found
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {formData.items?.length > 0 ? (
                  <div className="space-y-2.5">
                    {formData.items.map((item, idx) => {
                      const id = getItemId(item);
                      const isStripType = isStripMedicine(item);
                      const pack =
                        itemPackaging[id] || getDefaultPackState(item);

                      const formula = getFormulaText(item);
                      const therapeuticClass = getTherapeuticClassText(item);
                      const currentStock =
                        item.currentStock ?? getCurrentStock(item);

                      return (
                        <div
                          key={id || idx}
                          className="rounded-xl border border-emerald-200/80 bg-emerald-50/20 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-800">
                                  {item.name || item.productName}
                                </span>
                                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                                  {categoryLabel(item.mainCategories)}
                                </span>
                              </div>

                              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 rounded-lg border border-emerald-100 bg-white p-2 sm:grid-cols-3">
                                <p className="text-[10px] text-slate-500">
                                  SKU:{" "}
                                  <strong className="text-slate-700">
                                    {item.sku || "N/A"}
                                  </strong>
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  Form:{" "}
                                  <strong className="text-slate-700">
                                    {item.dosageForm || "N/A"}
                                  </strong>
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  Strength:{" "}
                                  <strong className="text-slate-700">
                                    {item.strength || "N/A"}
                                  </strong>
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  Units/Strip:{" "}
                                  <strong className="text-slate-700">
                                    {item.unitsPerStrip ?? 0}
                                  </strong>
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  Stock:{" "}
                                  <strong className="text-slate-700">
                                    {currentStock}
                                  </strong>
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  Price:{" "}
                                  <strong className="text-emerald-700">
                                    {money(item.price)}
                                  </strong>
                                </p>
                              </div>

                              {(formula || therapeuticClass) && (
                                <p className="mt-1.5 flex flex-wrap gap-2 text-[10px]">
                                  {formula && (
                                    <span className="inline-flex items-center gap-1 text-emerald-700">
                                      <FlaskConical size={11} />
                                      {formula}
                                    </span>
                                  )}
                                  {therapeuticClass && (
                                    <span className="inline-flex items-center gap-1 text-slate-600">
                                      <Stethoscope size={11} />
                                      {therapeuticClass}
                                    </span>
                                  )}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => handleRemoveProductItem(id)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>

                          {isStripType && (
                            <div className="mt-2.5 rounded-lg border border-emerald-200/80 bg-white p-2.5">
                              <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                <span className="flex items-center gap-1">
                                  <Package size={11} />
                                  Box · Strips · Loose Units
                                </span>
                                <span className="rounded bg-emerald-50 px-2 py-0.5">
                                  Total: {Number(item.quantity || 0)} units
                                </span>
                              </div>

                              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                                {[
                                  ["boxes", "Boxes"],
                                  ["stripsPerBox", "Strips / Box"],
                                  ["strips", "Strips"],
                                  ["unitsPerStrip", "Units / Strip"],
                                  ["looseUnits", "Loose Units"],
                                ].map(([key, label]) => (
                                  <div key={key}>
                                    <label className="mb-1 block text-[10px] font-semibold text-slate-600">
                                      {label}
                                    </label>
                                    <input
                                      type="number"
                                      min="0"
                                      value={pack[key]}
                                      disabled={submitting}
                                      onChange={(e) =>
                                        handlePackFieldChange(
                                          item,
                                          key,
                                          e.target.value,
                                        )
                                      }
                                      className="h-7 w-full rounded-lg border border-emerald-200 px-2 text-center text-xs outline-none focus:border-emerald-500"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-100 pt-2 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-slate-500">
                                Qty:
                              </span>
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                disabled={submitting || isStripType}
                                onChange={(e) =>
                                  onQtyChange(id, e.target.value)
                                }
                                className="h-7 w-16 rounded-lg border border-emerald-200 bg-white px-1.5 text-center text-xs font-semibold outline-none focus:border-emerald-500 disabled:bg-emerald-50/60"
                              />
                              <span className="text-[11px] text-slate-500">
                                × {money(item.price)}
                              </span>
                            </div>

                            <div className="font-bold text-slate-800">
                              Total:{" "}
                              <span className="text-emerald-700">
                                {currency}{" "}
                                {money(
                                  Number(item.price || 0) *
                                    Number(item.quantity || 0),
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/30 py-7 text-center">
                    <ShoppingCart
                      size={22}
                      className="mx-auto mb-2 text-emerald-400"
                    />
                    <p className="text-xs font-medium text-slate-600">
                      No medicines added
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Search and select medicines to create invoice
                    </p>
                  </div>
                )}

                <div>
                  <label className={labelClass}>Notes / Reference</label>
                  <textarea
                    rows={2}
                    value={formData.notes || ""}
                    disabled={submitting}
                    onChange={(e) => onFieldChange("notes", e.target.value)}
                    placeholder="Add invoice notes..."
                    className="w-full resize-none rounded-xl border border-emerald-200/80 bg-emerald-50/30 p-2.5 text-xs outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="space-y-3 rounded-xl border border-emerald-200/80 bg-white p-3.5 shadow-sm">
                <h4 className="border-b border-emerald-100 pb-3 text-xs font-bold text-slate-800">
                  Payment summary
                </h4>

                <div className="flex justify-between text-xs text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-700">
                    {money(subtotal)}
                  </span>
                </div>

                <div>
                  <label className={labelClass}>Discount amount</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.discountAmount ?? 0}
                    disabled={submitting}
                    onChange={(e) =>
                      onFieldChange("discountAmount", e.target.value)
                    }
                    className={fieldClass}
                  />
                </div>

                <div className="space-y-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-700">
                      Tax settings
                    </label>
                    <span className="rounded-md bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800">
                      Global rate: {globalTaxRate}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2 text-[11px]">
                    <span className="text-slate-500">Current tax rate</span>
                    <span className="font-bold text-emerald-700">
                      {currentTaxRate.toFixed(2)}%
                    </span>
                  </div>

                  <div>
                    <label className={labelClass}>Tax amount</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.taxAmount ?? 0}
                      disabled={submitting}
                      onChange={(e) =>
                        onFieldChange("taxAmount", e.target.value)
                      }
                      className={fieldClass}
                    />
                  </div>

                  <div className="flex justify-between border-t border-emerald-200/60 pt-2 text-[10px]">
                    <span className="text-slate-500">
                      Taxable amount after discount
                    </span>
                    <span className="font-semibold text-slate-700">
                      {money(taxableAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between text-xs text-slate-500">
                  <span>Discount</span>
                  <span>{money(discount)}</span>
                </div>

                <div className="flex justify-between text-xs text-slate-500">
                  <span>Tax amount</span>
                  <span>{money(taxAmount)}</span>
                </div>

                <div className="flex justify-between border-t border-emerald-100 pt-3">
                  <span className="text-xs font-bold text-slate-800">
                    Grand total
                  </span>
                  <span className="text-sm font-bold text-emerald-700">
                    {money(total)}
                  </span>
                </div>

                <div>
                  <label className={labelClass}>Payment method</label>
                  <select
                    value={formData.paymentMethod || "Cash"}
                    disabled={submitting}
                    onChange={(e) =>
                      onFieldChange("paymentMethod", e.target.value)
                    }
                    className={fieldClass}
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Paid amount</label>
                  <input
                    type="number"
                    value={formData.paidAmount ?? 0}
                    disabled={submitting}
                    onChange={(e) =>
                      onFieldChange("paidAmount", e.target.value)
                    }
                    className={fieldClass}
                  />
                </div>

                <div className="flex justify-between rounded-xl bg-emerald-50/60 p-2.5 ring-1 ring-emerald-200/60">
                  <span className="text-xs font-semibold text-slate-600">
                    Remaining balance
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      balance > 0 ? "text-amber-600" : "text-emerald-700"
                    }`}
                  >
                    {money(balance)}
                  </span>
                </div>

                <button
                  type="submit"
                  form="invoice-form"
                  disabled={submitting || feedback?.type === "success"}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 text-xs font-semibold text-white shadow-sm transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Saving...
                    </>
                  ) : feedback?.type === "success" ? (
                    <>
                      <CheckCircle2 size={14} />
                      Saved successfully
                    </>
                  ) : (
                    submitButtonText
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
