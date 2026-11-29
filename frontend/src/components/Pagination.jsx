import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  totalItems = 0,
  startIndex = 0,
  currentItemsCount = 0,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  loading = false,
}) {
  if (totalItems <= 0) return null;

  const getPages = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }

    if (currentPage >= totalPages - 3) {
      return [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  return (
    <div className="flex min-w-0 flex-col items-center justify-between gap-3 border-t border-emerald-100 bg-[#F4FBF7]/60 p-4 text-xs text-slate-600 sm:flex-row sm:px-5">
      <div className="whitespace-nowrap text-center sm:text-left">
        Showing{" "}
        <span className="font-semibold text-slate-800">{startIndex + 1}</span>{" "}
        to{" "}
        <span className="font-semibold text-slate-800">
          {Math.min(startIndex + currentItemsCount, totalItems)}
        </span>{" "}
        of <span className="font-semibold text-emerald-700">{totalItems}</span>{" "}
        results
      </div>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-1">
        <button
          disabled={currentPage <= 1 || loading}
          onClick={() => onPageChange(currentPage - 1)}
          className="rounded-xl border border-emerald-200/80 bg-white p-2 text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={15} />
        </button>

        {getPages().map((page, index) =>
          page === "..." ? (
            <span
              key={`dots-${index}`}
              className="px-1.5 font-semibold text-emerald-600/60"
            >
              ...
            </span>
          ) : (
            <button
              key={page}
              disabled={loading || currentPage === page}
              onClick={() => onPageChange(page)}
              className={`min-w-8 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                currentPage === page
                  ? "bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20"
                  : "border border-emerald-200/80 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              }`}
            >
              {page}
            </button>
          ),
        )}

        <button
          disabled={currentPage >= totalPages || loading}
          onClick={() => onPageChange(currentPage + 1)}
          className="rounded-xl border border-emerald-200/80 bg-white p-2 text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
