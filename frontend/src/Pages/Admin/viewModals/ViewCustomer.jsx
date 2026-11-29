import React from "react";
import { useSelector } from "react-redux";
import {
  X,
  Truck,
  Building2,
  GitBranch,
  UserRound,
  FileBadge2,
  ShieldCheck,
  FileText,
  ExternalLink,
  Phone,
  Mail,
  MapPin,
  Wallet,
  CreditCard,
  BookOpen,
  Edit3,
  Calendar,
} from "lucide-react";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";

export default function ViewCustomerModal({
  customer,
  onClose,
  onEdit,
  onViewLedger,
  entityName = "Supplier",
}) {
  const settings = useSelector(
    (state) => state.businessSettings?.settings || {},
  );
  const currency = settings?.businessDetails?.currency || "PKR";
  const formatDate = useDateFormat();

  if (!customer) return null;

  const isActive =
    typeof customer.isActive === "boolean"
      ? customer.isActive
      : String(customer.status || "Active").toLowerCase() === "active";

  const renderDocCard = (docValue, label, IconComponent) => {
    const hasDoc = Boolean(docValue);
    const isUrl =
      typeof docValue === "string" &&
      (docValue.startsWith("http://") ||
        docValue.startsWith("https://") ||
        docValue.startsWith("/"));

    const fileName = (() => {
      if (!hasDoc) return "Not uploaded";
      if (typeof docValue === "object" && docValue?.name) return docValue.name;
      try {
        const clean = String(docValue).split("?")[0];
        return clean.split("/").pop() || clean;
      } catch {
        return String(docValue);
      }
    })();

    return (
      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-emerald-200/80 bg-white px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <IconComponent size={15} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-slate-500">{label}</p>
            <p className="truncate text-xs font-semibold text-slate-800">
              {fileName}
            </p>
          </div>
        </div>

        {hasDoc && isUrl ? (
          <a
            href={docValue}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <FileText size={11} />
            View
            <ExternalLink size={10} />
          </a>
        ) : (
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400">
            {hasDoc ? "Attached" : "None"}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Truck size={18} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                    {entityName} Details
                  </span>
                  {customer.company_name && (
                    <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white ring-1 ring-white/25">
                      {customer.company_name}
                    </span>
                  )}
                  {customer.branch_number && (
                    <span className="rounded-md bg-emerald-950/25 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-50">
                      {customer.branch_number}
                    </span>
                  )}
                </div>
                <h2 className="mt-0.5 truncate text-sm font-bold tracking-tight text-white sm:text-base">
                  {customer.distributor_name ||
                    customer.name ||
                    "Untitled Record"}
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
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Company & Distributor Profile
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  isActive
                    ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                    : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? "bg-green-600" : "bg-slate-400"
                  }`}
                />
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <Building2 size={11} className="text-emerald-600" />
                  Company Name
                </p>
                <p className="mt-0.5 text-xs font-bold text-slate-800">
                  {customer.company_name || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <GitBranch size={11} className="text-emerald-600" />
                  Branch Number
                </p>
                <p className="mt-0.5 font-mono text-xs font-bold text-slate-800">
                  {customer.branch_number || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <Truck size={11} className="text-emerald-600" />
                  Distributor / Agency Name
                </p>
                <p className="mt-0.5 text-xs font-bold text-slate-800">
                  {customer.distributor_name || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <UserRound size={11} className="text-emerald-600" />
                  Contact / {entityName} Name
                </p>
                <p className="mt-0.5 text-xs font-bold text-slate-800">
                  {customer.name || "-"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 to-white p-3.5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Licensing & Authorization Records
              </span>
              <span className="rounded-full bg-green-100/80 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                Compliance
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <FileBadge2 size={11} className="text-emerald-600" />
                  Drug License Number
                </p>
                <p className="mt-0.5 font-mono text-xs font-bold text-slate-800">
                  {customer.license_number || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <ShieldCheck size={11} className="text-emerald-600" />
                  Authorization Number
                </p>
                <p className="mt-0.5 font-mono text-xs font-bold text-slate-800">
                  {customer.authorization_number || "-"}
                </p>
              </div>

              {renderDocCard(
                customer.license_document,
                "License Document",
                FileBadge2,
              )}

              {renderDocCard(
                customer.authorization_document,
                "Authorization Document",
                ShieldCheck,
              )}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Contact & Financial Ledger Summary
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <Phone size={11} className="text-emerald-600" />
                  Phone
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-800">
                  {customer.phone || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <Mail size={11} className="text-emerald-600" />
                  Email
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
                  {customer.email || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <Wallet size={11} className="text-emerald-600" />
                  Opening Balance
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-800">
                  {currency} {Number(customer.openingBalance || 0).toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
                  <CreditCard size={11} className="text-emerald-600" />
                  Credit Limit
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-green-800">
                  {currency} {Number(customer.creditLimit || 0).toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2 sm:col-span-2">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                  <MapPin size={11} className="text-emerald-600" />
                  Address
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                  {customer.address || "-"}
                </p>
              </div>
            </div>

            {customer.createdAt && (
              <div className="mt-3 flex items-center gap-1.5 border-t border-emerald-100/80 pt-2.5 text-[10px] text-slate-500">
                <Calendar size={11} className="text-emerald-600" />
                <span>
                  Created:{" "}
                  <strong className="text-slate-700">
                    {formatDate
                      ? formatDate(customer.createdAt)
                      : customer.createdAt}
                  </strong>
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-emerald-100 bg-white px-4 py-2.5 sm:px-5">
          {onViewLedger ? (
            <button
              type="button"
              onClick={() => onViewLedger(customer)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-3.5 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
            >
              <BookOpen size={13} />
              View ledger & balance
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(customer);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2 text-[11px] font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                <Edit3 size={13} />
                Edit record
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
    </div>
  );
}
