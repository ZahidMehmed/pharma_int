import React, { useEffect, useState } from "react";
import { X, AlertCircle, ShieldAlert } from "lucide-react";

const ErrorPopup = () => {
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleError = (event) => {
      console.log("POPUP ERROR:", event.detail);
      setError(event.detail);
    };

    window.addEventListener("api-error", handleError);

    return () => {
      window.removeEventListener("api-error", handleError);
    };
  }, []);

  if (!error) return null;

  const message =
    typeof error === "string"
      ? error
      : error?.message ||
        "An unexpected error occurred while processing your request.";

  const statusCode = error?.status || error?.statusCode || error?.code;

  return (
    <div className="fixed right-4 top-4 z-[99999] w-[calc(100%-32px)] max-w-sm animate-in fade-in slide-in-from-top-3 duration-200">
      <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7]/95 shadow-2xl backdrop-blur-md">
        <div className="bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-3.5 py-2 text-white">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25">
                <ShieldAlert size={13} className="text-white" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-50">
                System Alert
              </span>
              {statusCode && (
                <span className="rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white ring-1 ring-white/25">
                  {statusCode}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Close error popup"
              className="rounded-lg bg-white/10 p-1 text-white/85 transition hover:bg-white/20 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        <div className="p-3.5">
          <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50 text-rose-600">
                <AlertCircle size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-xs font-bold text-slate-800">
                  Something went wrong!
                </h3>
                <p className="mt-1 break-words text-[11px] leading-relaxed text-slate-600">
                  {message}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setError(null)}
              className="w-full rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorPopup;
