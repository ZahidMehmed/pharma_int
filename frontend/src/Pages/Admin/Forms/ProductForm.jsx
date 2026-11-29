import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  X,
  Pill,
  ImagePlus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Tag,
  Info,
  Sparkles,
  FlaskConical,
  Syringe,
  Droplets,
  Wind,
  Package,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { getCategoryList } from "../../../StoreAndHooks/slices/categorySlice";
import { getBrandList } from "../../../StoreAndHooks/slices/brandSlice";
import { getUnitList } from "../../../StoreAndHooks/slices/unitSlice";

const MAIN_CATEGORIES = ["OTC", "POM", "Controlled-Narcotic"];

const DOSAGE_FORMS = [
  {
    id: "Tablet",
    label: "Tablet",
    kind: "strip",
    packLabel: "Per Strip Info",
    valueLabel: "Tablets per strip",
    valuePlaceholder: "e.g. 10",
    unitOptions: ["Tablets / Strip"],
    defaultPackUnit: "Tablets / Strip",
    icon: Pill,
  },
  {
    id: "Capsule",
    label: "Capsule",
    kind: "strip",
    packLabel: "Per Strip Info",
    valueLabel: "Capsules per strip",
    valuePlaceholder: "e.g. 10",
    unitOptions: ["Capsules / Strip"],
    defaultPackUnit: "Capsules / Strip",
    icon: Pill,
  },
  {
    id: "Syrup",
    label: "Syrup",
    kind: "item",
    packLabel: "Per Bottle Info",
    valueLabel: "Bottle content / volume",
    valuePlaceholder: "e.g. 120",
    unitOptions: ["ml", "L"],
    defaultPackUnit: "ml",
    icon: FlaskConical,
  },
  {
    id: "Suspension",
    label: "Suspension",
    kind: "item",
    packLabel: "Per Bottle Info",
    valueLabel: "Bottle content / volume",
    valuePlaceholder: "e.g. 60",
    unitOptions: ["ml", "L"],
    defaultPackUnit: "ml",
    icon: FlaskConical,
  },
  {
    id: "Ointment",
    label: "Ointment",
    kind: "item",
    packLabel: "Per Tube Info",
    valueLabel: "Tube content / weight",
    valuePlaceholder: "e.g. 15",
    unitOptions: ["g", "mg"],
    defaultPackUnit: "g",
    icon: Package,
  },
  {
    id: "Cream",
    label: "Cream",
    kind: "item",
    packLabel: "Per Tube Info",
    valueLabel: "Tube content / weight",
    valuePlaceholder: "e.g. 30",
    unitOptions: ["g", "mg"],
    defaultPackUnit: "g",
    icon: Package,
  },
  {
    id: "Gel",
    label: "Gel",
    kind: "item",
    packLabel: "Per Tube Info",
    valueLabel: "Tube content / weight",
    valuePlaceholder: "e.g. 20",
    unitOptions: ["g", "mg"],
    defaultPackUnit: "g",
    icon: Package,
  },
  {
    id: "Injection",
    label: "Injection",
    kind: "item",
    packLabel: "Per Vial / Ampoule Info",
    valueLabel: "Content per vial / ampoule",
    valuePlaceholder: "e.g. 2 or 500",
    unitOptions: ["ml", "mg", "IU"],
    defaultPackUnit: "ml",
    icon: Syringe,
  },
  {
    id: "Drops",
    label: "Drops",
    kind: "item",
    packLabel: "Per Dropper Bottle Info",
    valueLabel: "Bottle content / volume",
    valuePlaceholder: "e.g. 15",
    unitOptions: ["ml"],
    defaultPackUnit: "ml",
    icon: Droplets,
  },
  {
    id: "Inhaler",
    label: "Inhaler",
    kind: "item",
    packLabel: "Per Inhaler Info",
    valueLabel: "Doses / puffs per inhaler",
    valuePlaceholder: "e.g. 200",
    unitOptions: ["puffs", "doses"],
    defaultPackUnit: "puffs",
    icon: Wind,
  },
  {
    id: "Spray",
    label: "Spray",
    kind: "item",
    packLabel: "Per Spray Bottle Info",
    valueLabel: "Bottle content / volume",
    valuePlaceholder: "e.g. 30",
    unitOptions: ["ml", "puffs"],
    defaultPackUnit: "ml",
    icon: Wind,
  },
  {
    id: "Powder",
    label: "Powder",
    kind: "item",
    packLabel: "Per Pack / Jar Info",
    valueLabel: "Pack content / weight",
    valuePlaceholder: "e.g. 100",
    unitOptions: ["g", "mg"],
    defaultPackUnit: "g",
    icon: Package,
  },
  {
    id: "Sachet",
    label: "Sachet",
    kind: "item",
    packLabel: "Per Sachet Info",
    valueLabel: "Sachet content / weight",
    valuePlaceholder: "e.g. 5",
    unitOptions: ["g", "mg", "ml"],
    defaultPackUnit: "g",
    icon: Package,
  },
  {
    id: "Suppository",
    label: "Suppository",
    kind: "item",
    packLabel: "Per Suppository Info",
    valueLabel: "Weight / strength per unit",
    valuePlaceholder: "e.g. 250",
    unitOptions: ["mg", "g"],
    defaultPackUnit: "mg",
    icon: Pill,
  },
  {
    id: "Lotion",
    label: "Lotion",
    kind: "item",
    packLabel: "Per Bottle Info",
    valueLabel: "Bottle content / volume",
    valuePlaceholder: "e.g. 100",
    unitOptions: ["ml", "g"],
    defaultPackUnit: "ml",
    icon: Droplets,
  },
  {
    id: "Patch",
    label: "Patch",
    kind: "item",
    packLabel: "Per Patch Info",
    valueLabel: "Patch size / dosage info",
    valuePlaceholder: "e.g. 50",
    unitOptions: ["mg", "mcg"],
    defaultPackUnit: "mg",
    icon: Package,
  },
];

const initialFormData = {
  mainCategories: "OTC",
  dosageForm: "Tablet",
  name: "",
  genericName: "",
  strength: "",
  unitsPerStrip: "",
  packSize: "",
  packUnit: "Tablets / Strip",
  packNotes: "",
  sku: "",
  barcode: "",
  batchNumber: "",
  expiryDate: "",
  category: "",
  brand: "",
  unit: "",
  purchasePrice: "0",
  salePrice: "0",
  openingStock: "0",
  minimumStock: "5",
  image: null,
  imageName: "",
  existingImage: "",
  description: "",
  notes: "",
  isActive: true,
};

const inputClass =
  "w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 disabled:bg-slate-100";

const labelClass = "mb-1 block text-[10px] font-semibold text-slate-600";

const formatDateInput = (dateVal) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
};

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  disabled,
  children,
  step,
  min,
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      {children || (
        <input
          id={name}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          step={step}
          min={min}
          className={inputClass}
        />
      )}
    </div>
  );
}

function Section({ icon: Icon, title, badge, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-3 sm:p-3.5 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
            <Icon size={14} />
          </span>
          <h4 className="text-xs font-bold text-slate-800">{title}</h4>
        </div>
        {badge && (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200/70">
            {badge}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
        {children}
      </div>
    </section>
  );
}

export default function ProductFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  title = "Add medicine",
  description = "Configure medicine formulation, category, specifications, pricing & stock.",
  submitText = "Save medicine",
}) {
  const dispatch = useDispatch();
  const { categories = [] } = useSelector((state) => state.categories || {});
  const { brands = [] } = useSelector((state) => state.brands || {});
  const { units = [] } = useSelector((state) => state.units || {});

  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [preview, setPreview] = useState("");

  const selectedFormConfig = useMemo(
    () =>
      DOSAGE_FORMS.find((f) => f.id === formData.dosageForm) || DOSAGE_FORMS[0],
    [formData.dosageForm],
  );

  const isStripForm = selectedFormConfig.kind === "strip";

  const profitMetrics = useMemo(() => {
    const purchase = Number(formData.purchasePrice) || 0;
    const sale = Number(formData.salePrice) || 0;
    const profit = sale - purchase;
    const margin = sale > 0 ? ((profit / sale) * 100).toFixed(1) : "0.0";
    return { profit, margin };
  }, [formData.purchasePrice, formData.salePrice]);

  useEffect(() => {
    dispatch(getCategoryList({ limit: "all", status: "active" }));
    dispatch(getBrandList({ limit: "all", status: "active" }));
    dispatch(getUnitList({ limit: "all", status: "active" }));
  }, [dispatch]);

  useEffect(() => {
    if (!isOpen) return;

    setFeedback(null);
    setSubmitting(false);

    if (initialData) {
      const matchedForm =
        DOSAGE_FORMS.find((f) => f.id === initialData.dosageForm) ||
        DOSAGE_FORMS[0];
      const isInitStrip = matchedForm.kind === "strip";
      const matchedMainCategory = MAIN_CATEGORIES.includes(
        initialData.mainCategories,
      )
        ? initialData.mainCategories
        : "OTC";

      setFormData({
        ...initialFormData,
        ...initialData,
        mainCategories: matchedMainCategory,
        dosageForm: matchedForm.id,
        category: initialData.category?._id || initialData.category || "",
        brand: initialData.brand?._id || initialData.brand || "",
        unit: initialData.unit?._id || initialData.unit || "",
        expiryDate: formatDateInput(initialData.expiryDate),
        unitsPerStrip: isInitStrip
          ? String(initialData.unitsPerStrip ?? initialData.packSize ?? "")
          : "",
        packSize: !isInitStrip ? String(initialData.packSize ?? "") : "",
        packUnit: initialData.packUnit || matchedForm.defaultPackUnit,
        packNotes: initialData.packNotes || "",
        notes: initialData.notes || "",
        openingStock: String(initialData.openingStock ?? "0"),
        minimumStock: String(initialData.minimumStock ?? "5"),
        purchasePrice: String(initialData.purchasePrice ?? "0"),
        salePrice: String(initialData.salePrice ?? "0"),
        isActive:
          typeof initialData.isActive === "boolean"
            ? initialData.isActive
            : true,
        image: null,
        imageName: "",
        existingImage: initialData.image || "",
      });
    } else {
      setFormData(initialFormData);
    }

    setPreview(initialData?.image || "");
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!formData.image) return;
    const url = URL.createObjectURL(formData.image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [formData.image]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDosageSelect = (formId) => {
    const targetConfig =
      DOSAGE_FORMS.find((f) => f.id === formId) || DOSAGE_FORMS[0];
    const nextIsStrip = targetConfig.kind === "strip";

    setFormData((prev) => ({
      ...prev,
      dosageForm: formId,
      unitsPerStrip: nextIsStrip ? prev.unitsPerStrip : "",
      packSize: !nextIsStrip ? prev.packSize : "",
      packUnit: targetConfig.defaultPackUnit,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file, imageName: file.name }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setFeedback(null);

    const data = new FormData();
    const fields = [
      "mainCategories",
      "dosageForm",
      "name",
      "genericName",
      "strength",
      "sku",
      "barcode",
      "batchNumber",
      "expiryDate",
      "category",
      "brand",
      "unit",
      "purchasePrice",
      "salePrice",
      "openingStock",
      "minimumStock",
      "description",
      "notes",
      "isActive",
    ];

    fields.forEach((key) => data.append(key, String(formData[key] ?? "")));

    if (isStripForm) {
      const stripCount = Math.max(0, Number(formData.unitsPerStrip) || 0);
      data.append("unitsPerStrip", String(stripCount));
      data.append("packSize", String(stripCount));
      data.append("packUnit", selectedFormConfig.defaultPackUnit);
    } else {
      data.append("unitsPerStrip", "0");
      data.append("packSize", String(formData.packSize ?? "").trim());
      data.append("packUnit", String(formData.packUnit ?? "").trim());
    }

    data.append("packNotes", String(formData.packNotes ?? "").trim());

    if (formData.image) data.append("product-image", formData.image);

    setSubmitting(true);

    try {
      await onSubmit(data);
      setFeedback({
        type: "success",
        message: initialData
          ? "Medicine updated successfully!"
          : "Medicine added successfully!",
      });
      setTimeout(onClose, 1800);
    } catch (error) {
      const status = Number(
        error?.status || error?.response?.status || error?.data?.status,
      );

      const message =
        status === 401
          ? "Your session has expired. Please login again."
          : status === 403
            ? "You are not authorized to perform this action."
            : error?.response?.data?.message ||
              error?.response?.data?.error ||
              error?.data?.message ||
              error?.message ||
              "Something went wrong. Please try again.";

      setFeedback({ type: "error", message });
      setTimeout(() => setFeedback(null), 3500);
    } finally {
      setSubmitting(false);
    }
  };

  const selectField = (label, name, items, placeholder) => (
    <Field label={label} name={name}>
      <select
        id={name}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        disabled={submitting}
        className={inputClass}
      >
        <option value="">{placeholder}</option>
        {items.map((item) => (
          <option key={item._id} value={item._id}>
            {item.name}
          </option>
        ))}
      </select>
    </Field>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-2 backdrop-blur-sm sm:p-4">
      <div className="flex max-h-[96dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#F4F8F6] shadow-2xl sm:max-h-[92dvh]">
        <div className="flex shrink-0 items-center justify-between border-b border-emerald-900/15 bg-gradient-to-r from-[#06241b] to-[#0b382a] px-4 py-3 text-white sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-xl bg-emerald-500/20 p-2 text-emerald-300 border border-emerald-400/20">
              <Pill size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-white sm:text-base">
                {title}
              </h3>
              <p className="mt-0.5 truncate text-[10px] text-emerald-200/80 sm:text-xs">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-emerald-200/70 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        <div className="relative flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
          {feedback && (
            <div
              role="alert"
              className={`sticky top-0 z-20 mx-auto flex w-full max-w-md items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-xl ${
                feedback.type === "success"
                  ? "border-emerald-200 text-emerald-600"
                  : "border-red-200 text-red-600"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 size={19} className="shrink-0" />
              ) : (
                <AlertCircle size={19} className="shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold">
                  {feedback.type === "success" ? "Success" : "Error"}
                </p>
                <p className="mt-0.5 text-[11px]">{feedback.message}</p>
              </div>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="rounded-md p-1 transition hover:bg-slate-100"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <form
            id="product-form-modal"
            onSubmit={handleSubmit}
            className="space-y-3"
          >
            <section className="rounded-xl border border-slate-200 bg-white p-3 sm:p-3.5 shadow-xs">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
                    <ShieldCheck size={14} />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      Regulatory Category
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Select OTC, POM, or Controlled-Narcotic classification
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 border border-emerald-200/70">
                  {formData.mainCategories}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {MAIN_CATEGORIES.map((cat) => {
                  const active = formData.mainCategories === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      disabled={submitting}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          mainCategories: cat,
                        }))
                      }
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/20"
                          : "border-slate-200 bg-slate-50/70 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-700"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border border-emerald-200/80 bg-white p-3 sm:p-3.5 shadow-xs">
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
                    <Sparkles size={14} />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      1. Select Medicine Formulation Type
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Choose medicine type to set per-item details
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white">
                  {selectedFormConfig.label}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                {DOSAGE_FORMS.map((item) => {
                  const Icon = item.icon;
                  const active = formData.dosageForm === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDosageSelect(item.id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg border px-1.5 py-2 text-center transition ${
                        active
                          ? "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                          : "border-slate-200 bg-slate-50/70 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-700"
                      }`}
                    >
                      <Icon
                        size={14}
                        className={active ? "text-white" : "text-emerald-600"}
                      />
                      <span className="w-full truncate text-[10px] font-semibold">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <Section
              icon={Layers}
              title={selectedFormConfig.packLabel}
              badge="Per-item info only"
            >
              {isStripForm ? (
                <Field
                  label={selectedFormConfig.valueLabel}
                  name="unitsPerStrip"
                  type="number"
                  min="0"
                  value={formData.unitsPerStrip}
                  onChange={handleChange}
                  placeholder={selectedFormConfig.valuePlaceholder}
                  disabled={submitting}
                />
              ) : (
                <>
                  <Field
                    label={selectedFormConfig.valueLabel}
                    name="packSize"
                    value={formData.packSize}
                    onChange={handleChange}
                    placeholder={selectedFormConfig.valuePlaceholder}
                    disabled={submitting}
                  />
                  <Field label="Measurement unit" name="packUnit">
                    <select
                      id="packUnit"
                      name="packUnit"
                      value={formData.packUnit}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass}
                    >
                      {selectedFormConfig.unitOptions.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </Field>
                </>
              )}

              <div className={isStripForm ? "" : "sm:col-span-2"}>
                <Field
                  label="Item specification note (optional)"
                  name="packNotes"
                  value={formData.packNotes}
                  onChange={handleChange}
                  placeholder={
                    isStripForm
                      ? `e.g. Alu-PVC strip of ${formData.unitsPerStrip || "10"} ${selectedFormConfig.label.toLowerCase()}s`
                      : `e.g. ${formData.packSize || "120"} ${formData.packUnit || ""} per ${selectedFormConfig.label.toLowerCase()}`
                  }
                  disabled={submitting}
                />
              </div>
            </Section>

            <Section icon={Pill} title="Medicine identification">
              <Field
                label="Medicine / Brand name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Panadol Extra"
                disabled={submitting}
              />
              <Field
                label="Generic name"
                name="genericName"
                value={formData.genericName}
                onChange={handleChange}
                placeholder="e.g. Paracetamol + Caffeine"
                disabled={submitting}
              />
              {selectField(
                "Generic / Salt formula",
                "category",
                categories,
                "Select category / formula",
              )}
              <Field
                label="Potency / Strength"
                name="strength"
                value={formData.strength}
                onChange={handleChange}
                placeholder="e.g. 500mg / 65mg"
                disabled={submitting}
              />
              {selectField("Base Unit", "unit", units, "Select unit")}
              {selectField(
                "Manufacturer / Company",
                "brand",
                brands,
                "Select manufacturer",
              )}
              <Field
                label="SKU / Medicine code"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="e.g. MED-0001"
                disabled={submitting}
              />
              <Field
                label="Barcode"
                name="barcode"
                value={formData.barcode}
                onChange={handleChange}
                placeholder="Scan or enter barcode"
                disabled={submitting}
              />
            </Section>

            <Section
              icon={Tag}
              title="Pricing & Stock thresholds"
              badge={`Margin: ${profitMetrics.margin}%`}
            >
              <Field
                label="Purchase price"
                name="purchasePrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.purchasePrice}
                onChange={handleChange}
                placeholder="0.00"
                disabled={submitting}
              />
              <Field
                label="Sale price"
                name="salePrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.salePrice}
                onChange={handleChange}
                placeholder="0.00"
                disabled={submitting}
              />
              <Field
                label="Opening stock"
                name="openingStock"
                type="number"
                min="0"
                value={formData.openingStock}
                onChange={handleChange}
                placeholder="0"
                disabled={submitting}
              />
              <Field
                label="Minimum stock alert level"
                name="minimumStock"
                type="number"
                min="0"
                value={formData.minimumStock}
                onChange={handleChange}
                placeholder="5"
                disabled={submitting}
              />
              <Field
                label="Batch / Lot number"
                name="batchNumber"
                value={formData.batchNumber}
                onChange={handleChange}
                placeholder="e.g. BTH-2026-A"
                disabled={submitting}
              />
              <Field
                label="Expiry date"
                name="expiryDate"
                type="date"
                value={formData.expiryDate}
                onChange={handleChange}
                disabled={submitting}
              />
            </Section>

            <Section icon={ImagePlus} title="Medicine image & notes">
              <div className="sm:col-span-2">
                <label className={labelClass}>Medicine packaging image</label>
                <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-emerald-300/80 bg-emerald-50/30 p-3 sm:flex-row sm:items-center">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Medicine preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImagePlus size={22} className="text-emerald-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-700">
                      {formData.imageName ||
                        (preview
                          ? "Current medicine image"
                          : "Upload medicine box / strip photo")}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      PNG, JPG or WEBP up to 5MB
                    </p>
                  </div>
                  <label
                    className={`cursor-pointer rounded-lg border border-emerald-200 bg-white px-3 py-2 text-[10px] font-semibold text-emerald-700 transition hover:border-emerald-500 hover:bg-emerald-50 ${
                      submitting ? "pointer-events-none opacity-50" : ""
                    }`}
                  >
                    Browse image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      disabled={submitting}
                      className="hidden"
                    />
                  </label>
                  {preview && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          image: null,
                          imageName: "",
                          existingImage: "",
                        }));
                        setPreview("");
                      }}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <Field
                label="Usage instructions / Description"
                name="description"
              >
                <textarea
                  id="description"
                  name="description"
                  rows={2}
                  value={formData.description}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="Storage notes, dosage instructions, or remarks..."
                  className={`${inputClass} h-auto min-h-[60px] resize-none py-2`}
                />
              </Field>

              <Field label="Internal notes" name="notes">
                <textarea
                  id="notes"
                  name="notes"
                  rows={2}
                  value={formData.notes}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="Optional internal remarks..."
                  className={`${inputClass} h-auto min-h-[60px] resize-none py-2`}
                />
              </Field>
            </Section>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600">
                  <Info size={14} />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-700">
                    Medicine availability status
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    {formData.isActive
                      ? "Active and available for POS & invoicing"
                      : "Inactive (hidden from sales)"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))
                }
                className={`relative h-5 w-10 rounded-full transition ${
                  formData.isActive ? "bg-emerald-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                    formData.isActive ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          </form>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 bg-white p-3 sm:flex-row sm:justify-end sm:px-5">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-full rounded-lg border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="product-form-modal"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {submitting && <Loader2 size={14} className="animate-spin" />}
            {submitting ? "Saving..." : submitText}
          </button>
        </div>
      </div>
    </div>
  );
}
