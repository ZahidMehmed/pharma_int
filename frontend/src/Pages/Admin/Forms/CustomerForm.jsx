import React, { useState, useEffect, useRef } from "react";
import {
  X,
  UserRound,
  Phone,
  Mail,
  MapPin,
  Wallet,
  CreditCard,
  AlertCircle,
  Loader2,
  Check,
  CheckCircle2,
  Building2,
  GitBranch,
  Truck,
  FileBadge2,
  ShieldCheck,
  Upload,
  FileText,
  Trash2,
} from "lucide-react";

const ACCEPTED_DOC_TYPES = ".pdf,.png,.jpg,.jpeg,.webp";

export default function CustomerFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  title = "Add Supplier",
  description = "Fill in the details to save the supplier record.",
  submitText = "Save supplier",
  entityName = "Supplier",
}) {
  const getDefaultFormData = () => ({
    name: "",
    company_name: "",
    branch_number: "",
    distributor_name: "",
    license_number: "",
    license_document: null,
    authorization_number: "",
    authorization_document: null,
    phone: "",
    email: "",
    address: "",
    openingBalance: "0",
    creditLimit: "0",
    isActive: true,
  });

  const [formData, setFormData] = useState(getDefaultFormData);
  const [existingDocs, setExistingDocs] = useState({
    license_document: "",
    authorization_document: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    clearTimeout(timerRef.current);
    setFieldErrors({});
    setToast(null);
    setSubmitting(false);

    if (initialData) {
      setFormData({
        name: initialData.name ?? "",
        company_name: initialData.company_name ?? "",
        branch_number: initialData.branch_number ?? "",
        distributor_name: initialData.distributor_name ?? "",
        license_number: initialData.license_number ?? "",
        license_document: null,
        authorization_number: initialData.authorization_number ?? "",
        authorization_document: null,
        phone: initialData.phone ?? "",
        email: initialData.email ?? "",
        address: initialData.address ?? "",
        openingBalance: initialData.openingBalance ?? "0",
        creditLimit: initialData.creditLimit ?? "0",
        isActive:
          typeof initialData.isActive === "boolean"
            ? initialData.isActive
            : true,
      });
      setExistingDocs({
        license_document:
          typeof initialData.license_document === "string"
            ? initialData.license_document
            : "",
        authorization_document:
          typeof initialData.authorization_document === "string"
            ? initialData.authorization_document
            : "",
      });
    } else {
      setFormData(getDefaultFormData());
      setExistingDocs({
        license_document: "",
        authorization_document: "",
      });
    }

    return () => clearTimeout(timerRef.current);
  }, [initialData, isOpen]);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  if (!isOpen) return null;

  const showMessage = (type, message, duration) => {
    clearTimeout(timerRef.current);
    setToast({ type, message });

    timerRef.current = setTimeout(() => {
      setToast(null);
      if (type === "success") onClose();
    }, duration);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => {
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });

    setToast(null);
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    const file = files?.[0] || null;

    setFormData((prev) => ({
      ...prev,
      [name]: file,
    }));

    setFieldErrors((prev) => {
      const updated = { ...prev };
      delete updated[name];
      return updated;
    });

    setToast(null);
  };

  const clearSelectedFile = (field) => {
    setFormData((prev) => ({
      ...prev,
      [field]: null,
    }));
  };

  const handleStatusToggle = () => {
    setFormData((prev) => ({
      ...prev,
      isActive: !prev.isActive,
    }));
  };

  const getFileName = (value) => {
    if (!value) return "";
    if (value instanceof File) return value.name;
    try {
      const clean = String(value).split("?")[0];
      return clean.split("/").pop() || clean;
    } catch {
      return String(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setFieldErrors({});
    setToast(null);

    const trimmed = {
      name: formData.name.trim(),
      company_name: formData.company_name.trim(),
      branch_number: formData.branch_number.trim(),
      distributor_name: formData.distributor_name.trim(),
      license_number: formData.license_number.trim(),
      authorization_number: formData.authorization_number.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
      openingBalance: Number(formData.openingBalance || 0),
      creditLimit: Number(formData.creditLimit || 0),
      isActive: formData.isActive,
    };

    const hasNewFiles =
      formData.license_document instanceof File ||
      formData.authorization_document instanceof File;

    let payload;
    if (hasNewFiles) {
      const fd = new FormData();
      Object.entries(trimmed).forEach(([key, val]) => {
        fd.append(key, String(val));
      });
      if (formData.license_document instanceof File) {
        fd.append("license_document", formData.license_document);
      } else if (existingDocs.license_document) {
        fd.append("license_document", existingDocs.license_document);
      }

      if (formData.authorization_document instanceof File) {
        fd.append("authorization_document", formData.authorization_document);
      } else if (existingDocs.authorization_document) {
        fd.append(
          "authorization_document",
          existingDocs.authorization_document,
        );
      }
      payload = fd;
    } else {
      payload = {
        ...trimmed,
        ...(existingDocs.license_document && {
          license_document: existingDocs.license_document,
        }),
        ...(existingDocs.authorization_document && {
          authorization_document: existingDocs.authorization_document,
        }),
      };
    }

    setSubmitting(true);

    try {
      await onSubmit(payload);
      showMessage("success", `${entityName} saved successfully`, 2000);
    } catch (error) {
      const backendError =
        error?.errors ||
        error?.payload?.errors ||
        error?.response?.data?.errors ||
        {};

      const message =
        error?.message ||
        error?.payload?.message ||
        error?.response?.data?.message ||
        "Something went wrong. Please try again.";

      setFieldErrors(backendError);
      showMessage("error", message, 3000);
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-emerald-50/30 py-2.5 pl-9 pr-3 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:bg-white focus:ring-4 disabled:bg-slate-100 ${
      fieldErrors[field]
        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
        : "border-emerald-200/80 focus:border-emerald-500 focus:ring-emerald-500/15"
    }`;

  const labelClass = "mb-1.5 block text-[11px] font-semibold text-slate-700";

  const renderError = (field) =>
    fieldErrors[field] ? (
      <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-rose-600">
        <AlertCircle size={11} />
        {fieldErrors[field]}
      </p>
    ) : null;

  const renderUploadBox = (field, label, IconComponent) => {
    const selectedFile = formData[field];
    const savedUrl = existingDocs[field];
    const displayName =
      selectedFile instanceof File ? selectedFile.name : getFileName(savedUrl);

    return (
      <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3 transition hover:border-emerald-300">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
            <IconComponent size={13} className="text-emerald-600" />
            {label}
          </span>
          <span className="text-[10px] text-slate-400">PDF / IMG</span>
        </div>

        {displayName ? (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <FileText size={14} className="shrink-0 text-emerald-600" />
              <span className="truncate text-[11px] font-medium text-slate-700">
                {displayName}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <label className="cursor-pointer rounded-md px-2 py-1 text-[10px] font-semibold text-emerald-700 transition hover:bg-emerald-50">
                Replace
                <input
                  type="file"
                  name={field}
                  accept={ACCEPTED_DOC_TYPES}
                  onChange={handleFileChange}
                  disabled={submitting}
                  className="hidden"
                />
              </label>
              {selectedFile instanceof File && (
                <button
                  type="button"
                  onClick={() => clearSelectedFile(field)}
                  disabled={submitting}
                  title="Remove selected file"
                  className="rounded-md p-1 text-rose-500 transition hover:bg-rose-50"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>
        ) : (
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-emerald-300/90 bg-white px-3 py-3 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40">
            <Upload size={16} className="mb-1 text-emerald-600" />
            <span className="text-[11px] font-semibold text-emerald-800">
              Click to upload {label.toLowerCase()}
            </span>
            <span className="mt-0.5 text-[10px] text-slate-400">
              PDF, JPG, PNG, WEBP
            </span>
            <input
              type="file"
              name={field}
              accept={ACCEPTED_DOC_TYPES}
              onChange={handleFileChange}
              disabled={submitting}
              className="hidden"
            />
          </label>
        )}
        {renderError(field)}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {toast && (
          <div
            className={`absolute left-1/2 top-[70px] z-[60] flex w-[calc(100%-32px)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-xl ${
              toast.type === "success"
                ? "border-emerald-300 text-emerald-700"
                : "border-rose-200 text-rose-600"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={18} className="shrink-0" />
            )}
            <p className="flex-1 text-xs font-semibold">{toast.message}</p>
            <button
              type="button"
              onClick={() => {
                clearTimeout(timerRef.current);
                setToast(null);
              }}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Truck size={18} className="text-white" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold tracking-tight text-white sm:text-base">
                  {title}
                </h3>
                <p className="mt-0.5 truncate text-[11px] text-emerald-100">
                  {description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:bg-white/20 hover:text-white disabled:opacity-50"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          <form
            id="reusable-entity-form"
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-4 w-1 rounded-full bg-emerald-600" />
                  <h4 className="text-xs font-bold text-slate-800">
                    Company & Distributor Details
                  </h4>
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Pharma Supply
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      name="company_name"
                      placeholder="e.g. Getz Pharma, GSK"
                      value={formData.company_name}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("company_name")}
                    />
                  </div>
                  {renderError("company_name")}
                </div>

                <div>
                  <label className={labelClass}>Branch Number / Code</label>
                  <div className="relative">
                    <GitBranch
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      name="branch_number"
                      placeholder="e.g. BR-02, RYK-01"
                      value={formData.branch_number}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("branch_number")}
                    />
                  </div>
                  {renderError("branch_number")}
                </div>

                <div>
                  <label className={labelClass}>
                    Distributor / Agency Name{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Truck
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      name="distributor_name"
                      placeholder="Enter distributor / agency name"
                      value={formData.distributor_name}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("distributor_name")}
                    />
                  </div>
                  {renderError("distributor_name")}
                </div>

                <div>
                  <label className={labelClass}>
                    Contact / {entityName} Name{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <UserRound
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      name="name"
                      placeholder="Enter contact person name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("name")}
                    />
                  </div>
                  {renderError("name")}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 to-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-4 w-1 rounded-full bg-green-600" />
                  <h4 className="text-xs font-bold text-slate-800">
                    Licensing & Authorization Documents
                  </h4>
                </div>
                <span className="rounded-full bg-green-100/80 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                  Compliance
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Drug License Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FileBadge2
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      name="license_number"
                      placeholder="Enter drug license number"
                      value={formData.license_number}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("license_number")}
                    />
                  </div>
                  {renderError("license_number")}
                </div>

                <div>
                  <label className={labelClass}>Authorization Number</label>
                  <div className="relative">
                    <ShieldCheck
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      name="authorization_number"
                      placeholder="Enter company authorization no."
                      value={formData.authorization_number}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("authorization_number")}
                    />
                  </div>
                  {renderError("authorization_number")}
                </div>

                {renderUploadBox(
                  "license_document",
                  "License Document",
                  FileBadge2,
                )}

                {renderUploadBox(
                  "authorization_document",
                  "Authorization Document",
                  ShieldCheck,
                )}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-4 w-1 rounded-full bg-emerald-600" />
                <h4 className="text-xs font-bold text-slate-800">
                  Contact & Account Details
                </h4>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Phone <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      name="phone"
                      placeholder="03001234567"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("phone")}
                    />
                  </div>
                  {renderError("phone")}
                </div>

                <div>
                  <label className={labelClass}>
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="example@domain.com"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("email")}
                    />
                  </div>
                  {renderError("email")}
                </div>

                <div>
                  <label className={labelClass}>Opening Balance</label>
                  <div className="relative">
                    <Wallet
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="number"
                      name="openingBalance"
                      min="0"
                      step="0.01"
                      value={formData.openingBalance}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("openingBalance")}
                    />
                  </div>
                  {renderError("openingBalance")}
                </div>

                <div>
                  <label className={labelClass}>Credit Limit</label>
                  <div className="relative">
                    <CreditCard
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="number"
                      name="creditLimit"
                      min="0"
                      step="0.01"
                      value={formData.creditLimit}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputClass("creditLimit")}
                    />
                  </div>
                  {renderError("creditLimit")}
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Address</label>
                  <div className="relative">
                    <MapPin
                      size={14}
                      className="pointer-events-none absolute left-3 top-3 text-emerald-600"
                    />
                    <textarea
                      name="address"
                      rows={2}
                      placeholder="Enter complete warehouse / office address"
                      value={formData.address}
                      onChange={handleChange}
                      disabled={submitting}
                      className={`${inputClass("address")} resize-none`}
                    />
                  </div>
                  {renderError("address")}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-white px-4 py-3 shadow-sm">
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {entityName} Status
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Control whether this record is active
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
                  aria-checked={formData.isActive}
                  onClick={handleStatusToggle}
                  disabled={submitting}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
                    formData.isActive ? "bg-green-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      formData.isActive ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-emerald-100 bg-white px-5 py-3">
          <p className="text-[10px] text-slate-400">
            <span className="text-rose-500">*</span> Required fields
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="reusable-entity-form"
              disabled={submitting}
              className="inline-flex min-w-32 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check size={14} />
                  {submitText}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
