import React from "react";
import {
  X,
  Pill,
  FlaskConical,
  Stethoscope,
  FileText,
  Edit3,
  Hash,
  Calendar,
} from "lucide-react";

export default function ViewCategoryModal({ addValue, onClose, onEdit }) {
  if (!addValue) return null;

  const isActive =
    typeof addValue.isActive === "boolean"
      ? addValue.isActive
      : String(addValue.status || "Active").toLowerCase() === "active";

  const formatDate = (value) => {
    if (!value) return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const createdLabel = formatDate(addValue.createdAt);
  const updatedLabel = formatDate(addValue.updatedAt);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Pill size={16} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                    Category Details
                  </span>
                  {addValue.CategoryID && (
                    <span className="rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                      {addValue.CategoryID}
                    </span>
                  )}
                </div>
                <h2 className="mt-0.5 truncate text-sm font-bold tracking-tight text-white">
                  {addValue.name || "Untitled Category"}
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

        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
          <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Category Identification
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

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                <p className="text-[10px] font-medium text-slate-500">
                  Category Name
                </p>
                <p className="mt-0.5 text-xs font-bold text-slate-800">
                  {addValue.name || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2">
                <p className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
                  <Hash size={11} className="text-emerald-600" />
                  Category ID
                </p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-slate-700">
                  {addValue.CategoryID || "Auto-generated"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 to-white p-3 shadow-sm">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Clinical & Chemical Profile
              </span>
              <span className="rounded-full bg-green-100/80 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                Pharma Spec
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                  <FlaskConical size={12} className="text-emerald-600" />
                  Medicine Formula (Active Salt)
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {addValue.formula || "-"}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-white px-3 py-2">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                  <Stethoscope size={12} className="text-emerald-600" />
                  Therapeutic Class
                </p>
                <div className="mt-1">
                  {addValue.therapeuticClass ? (
                    <span className="inline-block rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-semibold text-green-800">
                      {addValue.therapeuticClass}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">-</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                <FileText size={12} className="text-emerald-600" />
                Clinical Notes / Description
              </p>
              <p className="mt-1 rounded-xl border border-emerald-100/80 bg-emerald-50/30 px-3 py-2 text-xs leading-relaxed text-slate-700">
                {addValue.description ||
                  "No clinical notes or description provided for this category."}
              </p>
            </div>

            {(createdLabel || updatedLabel) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-100/80 pt-2 text-[10px] text-slate-500">
                {createdLabel && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={11} className="text-emerald-600" />
                    Created:{" "}
                    <strong className="text-slate-700">{createdLabel}</strong>
                  </span>
                )}
                {updatedLabel && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={11} className="text-emerald-600" />
                    Updated:{" "}
                    <strong className="text-slate-700">{updatedLabel}</strong>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-2.5">
          {onEdit && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(addValue);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-3.5 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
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
