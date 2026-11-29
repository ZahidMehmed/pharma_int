import React, { useState, useEffect, useRef } from "react";
import {
  X,
  CheckCircle2,
  Save,
  AlertCircle,
  Loader2,
  FlaskConical,
  Stethoscope,
  Tag,
  FileText,
  Pill,
  Sparkles,
} from "lucide-react";

const THERAPEUTIC_PRESETS = [
  "Analgesic & Antipyretic",
  "Broad-Spectrum Antibiotic",
  "Antihypertensive",
  "Antidiabetic",
  "Proton Pump Inhibitor (PPI)",
  "Antihistamine",
  "NSAID / Anti-inflammatory",
  "Multivitamin & Supplement",
];

const AdditionForm = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  title = "Add category",
  description = "Fill in the details to save a new medicine category.",
  submitText = "Save category",
}) => {
  const [formData, setFormData] = useState({
    name: "",
    formula: "",
    therapeuticClass: "",
    description: "",
    isActive: true,
  });
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    clearTimeout(timer.current);
    setFeedback(null);
    setSubmitting(false);

    let computedIsActive = true;

    if (typeof initialData?.isActive === "boolean") {
      computedIsActive = initialData.isActive;
    } else if (initialData?.status) {
      computedIsActive = initialData.status.toLowerCase() === "active";
    }

    setFormData({
      name: initialData?.name || "",
      formula: initialData?.formula || "",
      therapeuticClass: initialData?.therapeuticClass || "",
      description: initialData?.description || "",
      isActive: computedIsActive,
    });

    return () => clearTimeout(timer.current);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const getErrorMessage = (error) => {
    if (!error) return "Something went wrong. Please try again.";

    if (typeof error === "string") return error;

    if (Array.isArray(error)) {
      return error
        .map((item) => getErrorMessage(item))
        .filter(Boolean)
        .join(", ");
    }

    const candidates = [
      error.response?.data,
      error.payload,
      error.data,
      error.response,
      error.errors,
      error.error,
      error.message,
    ];

    for (const item of candidates) {
      if (item === undefined || item === null) continue;

      if (typeof item === "string" && item.trim()) {
        return item;
      }

      if (typeof item === "object") {
        const message = getErrorMessage(item);
        if (message) return message;
      }
    }

    if (error.request && !error.response) {
      return "Network error. Please check your internet connection.";
    }

    return "Something went wrong. Please try again.";
  };

  const showFeedback = (type, message, duration) => {
    clearTimeout(timer.current);
    setFeedback({ type, message });

    if (type === "success") {
      timer.current = setTimeout(() => {
        setFeedback(null);
        onClose();
      }, duration);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!formData.name.trim()) {
      showFeedback("error", "Category name is required.", 3000);
      return;
    }

    if (!formData.formula.trim()) {
      showFeedback("error", "Medicine formula (salt) is required.", 3000);
      return;
    }

    if (!formData.therapeuticClass.trim()) {
      showFeedback("error", "Therapeutic class is required.", 3000);
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const result = await onSubmit({
        ...formData,
        name: formData.name.trim(),
        formula: formData.formula.trim(),
        therapeuticClass: formData.therapeuticClass.trim(),
        description: formData.description.trim(),
        status: formData.isActive ? "Active" : "Inactive",
      });

      if (!result) {
        throw new Error("Request failed. No successful response received.");
      }

      if (result.meta?.requestStatus === "rejected") {
        throw (
          result.payload ||
          result.error || {
            message: "Request failed",
          }
        );
      }

      if (result.meta && result.meta.requestStatus !== "fulfilled") {
        throw new Error("Request was not completed successfully.");
      }

      if (result.success === false) {
        throw result;
      }

      if (result.data?.success === false) {
        throw result.data;
      }

      showFeedback(
        "success",
        initialData ? "Updated successfully!" : "Created successfully!",
        1500,
      );
    } catch (error) {
      showFeedback("error", getErrorMessage(error), 5000);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {feedback && (
          <div
            role="alert"
            className={`absolute left-1/2 top-[70px] z-30 flex w-[calc(100%-24px)] -translate-x-1/2 items-center gap-3 rounded-xl border bg-white p-3 shadow-xl ${
              feedback.type === "success"
                ? "border-emerald-300 text-emerald-700"
                : "border-rose-200 text-rose-600"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={18} className="shrink-0" />
            )}

            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold">
                {feedback.type === "success" ? "Success" : "Error"}
              </p>
              <p className="mt-0.5 break-words text-[11px]">
                {feedback.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                clearTimeout(timer.current);
                setFeedback(null);
              }}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Pill size={16} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight">
                    {title}
                  </h2>
                  {initialData?.CategoryID && (
                    <span className="rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                      {initialData.CategoryID}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-[10px] text-emerald-100">
                  {description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
            <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Category Identification
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Required *
                </span>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Tag
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                  />
                  <input
                    type="text"
                    autoFocus
                    maxLength={80}
                    disabled={submitting}
                    placeholder="e.g. Analgesics & Antipyretics"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 to-white p-3 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <Sparkles size={11} className="text-green-600" />
                  Clinical & Chemical Profile
                </span>
                <span className="rounded-full bg-green-100/80 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                  Pharma Spec
                </span>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Medicine Formula (Active Salt){" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FlaskConical
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      maxLength={150}
                      disabled={submitting}
                      placeholder="e.g. Paracetamol, Amoxicillin + Clavulanic Acid"
                      value={formData.formula}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          formula: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Therapeutic Class <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Stethoscope
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      maxLength={100}
                      disabled={submitting}
                      placeholder="e.g. Broad-Spectrum Antibiotic"
                      value={formData.therapeuticClass}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          therapeuticClass: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {THERAPEUTIC_PRESETS.map((preset) => {
                      const isSelected =
                        formData.therapeuticClass.toLowerCase() ===
                        preset.toLowerCase();
                      return (
                        <button
                          key={preset}
                          type="button"
                          disabled={submitting}
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              therapeuticClass: preset,
                            }))
                          }
                          className={`rounded-lg border px-2 py-0.5 text-[10px] font-medium transition ${
                            isSelected
                              ? "border-green-600 bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm"
                              : "border-emerald-100 bg-emerald-50/40 text-slate-600 hover:border-emerald-300 hover:bg-emerald-100/60 hover:text-emerald-800"
                          }`}
                        >
                          {preset}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Clinical Notes / Description
                </label>
                <div className="relative">
                  <FileText
                    size={14}
                    className="pointer-events-none absolute left-3 top-2.5 text-emerald-600/80"
                  />
                  <textarea
                    rows={2}
                    maxLength={500}
                    disabled={submitting}
                    placeholder="Usage guidelines, storage notes, or contraindications..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-emerald-100/80 bg-emerald-50/40 px-3 py-2">
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    Category Availability
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Enable for medicine selection
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      formData.isActive
                        ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                        : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        formData.isActive ? "bg-green-600" : "bg-slate-400"
                      }`}
                    />
                    {formData.isActive ? "Active" : "Inactive"}
                  </span>

                  <button
                    type="button"
                    role="switch"
                    disabled={submitting}
                    aria-checked={formData.isActive}
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        isActive: !prev.isActive,
                      }))
                    }
                    className={`relative h-5 w-9 rounded-full transition-colors disabled:opacity-50 ${
                      formData.isActive ? "bg-green-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
                        formData.isActive ? "right-0.5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {(formData.name ||
              formData.formula ||
              formData.therapeuticClass) && (
              <div className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-green-50 px-3 py-2 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">
                      {formData.name || "Untitled Category"}
                    </p>
                    <p className="truncate text-[10px] font-medium text-emerald-700">
                      {formData.formula || "No formula specified"}
                    </p>
                  </div>
                  {formData.therapeuticClass && (
                    <span className="shrink-0 rounded-lg bg-white px-2 py-0.5 text-[10px] font-semibold text-green-700 shadow-sm ring-1 ring-emerald-200">
                      {formData.therapeuticClass}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              {submitting ? "Saving..." : submitText}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdditionForm;
