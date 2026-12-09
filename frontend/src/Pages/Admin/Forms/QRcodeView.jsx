import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import QRCode from "qrcode";
import {
  X,
  Download,
  QrCode,
  UserRound,
  ShieldCheck,
  Sparkles,
  Loader2,
  AlertCircle,
  Clock,
} from "lucide-react";
import { getEmployeeById } from "../../../StoreAndHooks/slices/EmpAndAttend/EmpSlice";

export default function EmployeeQRModal({ open, onClose, employee }) {
  const dispatch = useDispatch();

  const [employeeData, setEmployeeData] = useState(null);
  const [qrImage, setQrImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !employee?._id) return;
    let isMounted = true;

    const fetchEmployeeQR = async () => {
      try {
        setLoading(true);
        setError("");
        setQrImage("");
        setEmployeeData(null);

        const response = await dispatch(getEmployeeById(employee._id)).unwrap();
        const data = response?.data || response?.employee || response;

        if (!data?.qrToken) {
          throw new Error("Employee QR token not found");
        }

        const image = await QRCode.toDataURL(data.qrToken, {
          type: "image/png",
          width: 3000,
          margin: 4,
          errorCorrectionLevel: "H",
          rendererOpts: {
            quality: 1,
          },
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });

        if (isMounted) {
          setEmployeeData(data);
          setQrImage(image);
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.message || "Unable to generate QR code");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchEmployeeQR();

    return () => {
      isMounted = false;
    };
  }, [open, employee?._id, dispatch]);

  if (!open) return null;
  const downloadQR = () => {
    if (!qrImage) return;

    const link = document.createElement("a");
    link.href = qrImage;
    link.download = `${employeeData?.employeeId || "employee"}-QR-HD.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const currentEmployee = employeeData || employee;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Green Pharmacy Header */}
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <QrCode size={18} className="text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight">
                    Employee Attendance QR
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                    <Sparkles size={10} />
                    Pharma Pass
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-emerald-100">
                  Scan at pharmacy counter to check in or out
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:rotate-90 hover:bg-white/20 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4">
          {/* Staff Profile Card */}
          <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm transition-all duration-200 hover:border-emerald-200 hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-100 text-emerald-700 shadow-inner">
                {currentEmployee?.profileImage ? (
                  <img
                    src={currentEmployee.profileImage}
                    alt={currentEmployee.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={22} />
                )}
                <span className="absolute bottom-1 right-1 h-2 w-2 rounded-full bg-green-500 ring-2 ring-white" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                    {currentEmployee?.name || "Staff Member"}
                  </h3>
                  {currentEmployee?.employeeId && (
                    <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                      {currentEmployee.employeeId}
                    </span>
                  )}
                </div>

                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                  {currentEmployee?.designation || "Pharmacy Staff"}
                </p>

                <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-green-100/80 px-2.5 py-0.5 text-[10px] font-semibold text-green-800">
                  <Clock size={11} className="text-green-600" />
                  {currentEmployee?.shift?.name || "No shift assigned"}
                </div>
              </div>
            </div>
          </div>

          {/* QR Code Showcase Card */}
          <div className="relative flex min-h-[265px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/70 via-white to-emerald-50/40 p-4 shadow-sm">
            {/* Subtle corner brackets */}
            <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 rounded-tl-md border-l-2 border-t-2 border-emerald-500/50" />
            <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 rounded-tr-md border-r-2 border-t-2 border-emerald-500/50" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-emerald-500/50" />
            <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-emerald-500/50" />

            {loading ? (
              <div className="flex flex-col items-center justify-center gap-2.5 py-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100/80 text-emerald-600 shadow-sm">
                  <Loader2 size={22} className="animate-spin" />
                </div>
                <p className="text-xs font-semibold text-emerald-800">
                  Generating secure QR pass...
                </p>
                <p className="text-[10px] text-slate-400">
                  Fetching encrypted staff token
                </p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-6 text-center animate-in fade-in zoom-in-95 duration-200">
                <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-rose-200">
                  <AlertCircle size={22} />
                </div>
                <p className="text-xs font-bold text-rose-600">{error}</p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Please check employee token configuration and retry.
                </p>
              </div>
            ) : qrImage ? (
              <div className="flex flex-col items-center animate-in fade-in zoom-in-95 duration-300">
                <div className="group relative rounded-2xl border border-emerald-200 bg-white p-2.5 shadow-md shadow-emerald-900/5 transition-transform duration-300 hover:scale-[1.02]">
                  <img
                    src={qrImage}
                    alt="Employee attendance QR code"
                    className="h-52 w-52 max-w-full object-contain"
                    draggable={false}
                  />
                  {/* Gentle scan line animation */}
                  <div className="pointer-events-none absolute inset-x-2.5 top-2.5 h-0.5 rounded-full bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-60 animate-pulse" />
                </div>

                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
                  <ShieldCheck size={13} className="text-green-600" />
                  Verified Attendance QR
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400">
                <QrCode size={36} className="mb-2 text-emerald-300" />
                <p className="text-xs font-medium">QR code is not available</p>
              </div>
            )}
          </div>

          {/* Info Note */}
          <p className="rounded-xl border border-emerald-100 bg-white/80 px-3 py-2 text-center text-[11px] leading-relaxed text-slate-500">
            Save this QR pass on the staff member&apos;s phone. Scan it at the
            pharmacy attendance terminal to mark check-in or check-out.
          </p>
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-[0.98]"
          >
            Close
          </button>

          <button
            type="button"
            onClick={downloadQR}
            disabled={!qrImage || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={14} />
            Download QR
          </button>
        </div>
      </div>
    </div>
  );
}
