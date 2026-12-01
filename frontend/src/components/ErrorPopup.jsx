import React, { useEffect, useState } from "react";
import { X, AlertCircle, ShieldAlert } from "lucide-react";

const ErrorPopup = () => {
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleError = (event) => {
      setError(event.detail);
    };

    window.addEventListener("api-error", handleError);
    return () => window.removeEventListener("api-error", handleError);
  }, []);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  if (!error) return null;

  const message =
    typeof error === "string"
      ? error
      : error?.message || "An unexpected error occurred.";

  const statusCode = error?.status || error?.statusCode || error?.code;

  return (
    <div className="fixed right-4 top-4 z-[99999] w-[calc(100%-32px)] max-w-sm animate-in fade-in slide-in-from-top-3 duration-200">
      <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7]/95 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-3.5 py-2 text-white">
          <div className="flex items-center gap-2">
            <ShieldAlert size={15} />
            <span className="text-[10px] font-bold uppercase tracking-wider">
              System Alert
            </span>
            {statusCode && (
              <span className="rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[10px]">
                {statusCode}
              </span>
            )}
          </div>
          <button onClick={() => setError(null)} aria-label="Close error popup">
            <X size={15} />
          </button>
        </div>

        <div className="flex items-start gap-3 p-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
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

        <div className="px-3.5 pb-3.5">
          <button
            onClick={() => setError(null)}
            className="w-full rounded-xl bg-gradient-to-r from-green-600 to-emerald-500 px-4 py-2 text-[11px] font-semibold text-white transition hover:from-green-700 hover:to-emerald-600"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorPopup;
