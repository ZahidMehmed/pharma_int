import React from "react";
import { X, Tag, FileText, Edit3, Pill, CheckCircle2 } from "lucide-react";

export default function ViewCategoryModal({ addValue, onClose, onEdit }) {
  if (!addValue) return null;

  const isActive =
    typeof addValue.isActive === "boolean"
      ? addValue.isActive
      : (addValue.status || "Active").toLowerCase() === "active";

  const statusLabel = addValue.status || (isActive ? "Active" : "Inactive");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      {/* FLOATING MODAL CONTAINER */}
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* GREEN PHARMACY HEADER */}
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Pill className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-50 ring-1 ring-white/25">
                    Category Details
                  </span>
                </div>
                <h5 className="mt-1 truncate text-base font-bold tracking-tight text-white">
                  {addValue.name}
                </h5>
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

        {/* BODY CONTENT */}
        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
          <div className="space-y-4 rounded-xl border border-emerald-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-emerald-50 pb-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Category Overview
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${
                  isActive
                    ? "bg-green-100 text-green-800 ring-green-300"
                    : "bg-slate-100 text-slate-600 ring-slate-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? "bg-green-600" : "bg-slate-400"
                  }`}
                />
                {statusLabel}
              </span>
            </div>

            <div>
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Tag size={12} className="text-emerald-600" />
                Category Name
              </p>
              <p className="text-sm font-bold text-slate-900">
                {addValue.name || "-"}
              </p>
            </div>

            <div>
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <CheckCircle2 size={12} className="text-emerald-600" />
                Active Status
              </p>
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                  isActive
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-100 text-slate-600"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? "bg-green-600" : "bg-slate-400"
                  }`}
                />
                {statusLabel}
              </span>
            </div>

            <div>
              <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <FileText size={12} className="text-emerald-600" />
                Description
              </p>
              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 p-3">
                <p className="text-xs leading-relaxed text-slate-700">
                  {addValue.description ||
                    "No description provided for this category."}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-3">
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(addValue);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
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
  );
}
