import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import {
  QrCode,
  Camera,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  UserRound,
  SwitchCamera,
  ImagePlus,
  X,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { scanEmployeeQR } from "../../StoreAndHooks/QRslice";

const SCANNER_ID = "employee-qr-reader";

const scannerConfig = {
  fps: 20,
  qrbox: (width, height) => {
    const size = Math.floor(Math.min(width * 0.78, height * 0.78, 300));
    return { width: Math.max(size, 180), height: Math.max(size, 180) };
  },
  disableFlip: false,
  experimentalFeatures: {
    useBarCodeDetectorIfSupported: true,
  },
};

// Enhances contrast & sharpness on an uploaded image file so blurry/faint QRs read better
const enhanceImageForQR = (file) =>
  new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      try {
        const scale = Math.max(
          1,
          Math.min(2, 1200 / Math.max(img.width, img.height)),
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(file);
          return;
        }

        ctx.filter = "contrast(1.35) brightness(1.06)";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (!blob) {
              resolve(file);
              return;
            }
            resolve(
              new File([blob], file.name || "qr-enhanced.png", {
                type: "image/png",
              }),
            );
          },
          "image/png",
          0.95,
        );
      } catch {
        URL.revokeObjectURL(url);
        resolve(file);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });

export default function QRScanner() {
  const dispatch = useDispatch();

  const scannerRef = useRef(null);
  const processingRef = useRef(false);
  const startingRef = useRef(false);
  const mountedRef = useRef(false);
  const restartTimerRef = useRef(null);
  const blockedTokenRef = useRef(null);
  const noQrFramesRef = useRef(0);
  const fileInputRef = useRef(null);

  const [cameraLoading, setCameraLoading] = useState(true);
  const [cameraRunning, setCameraRunning] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [imageLoading, setImageLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [result, setResult] = useState(null);

  const startScanner = useCallback(async (cameraConfig) => {
    const scanner = scannerRef.current;

    if (!scanner || scanner.isScanning || startingRef.current) {
      return false;
    }

    try {
      startingRef.current = true;
      setCameraLoading(true);
      setCameraRunning(false);
      setCameraError("");

      await scanner.start(
        cameraConfig,
        scannerConfig,
        handleDecodedRef.current,
        () => {
          if (blockedTokenRef.current) {
            noQrFramesRef.current += 1;

            if (noQrFramesRef.current >= 5) {
              blockedTokenRef.current = null;
              noQrFramesRef.current = 0;
            }
          }
        },
      );

      if (mountedRef.current) {
        setCameraRunning(true);
      }

      return true;
    } catch (err) {
      console.error("Camera error:", err);

      if (mountedRef.current) {
        setCameraError(
          err?.message ||
            "Camera could not be started. Please allow camera permission.",
        );
      }

      return false;
    } finally {
      startingRef.current = false;

      if (mountedRef.current) {
        setCameraLoading(false);
      }
    }
  }, []);

  const startScannerRef = useRef(startScanner);
  startScannerRef.current = startScanner;

  const scheduleRestart = useCallback(() => {
    clearTimeout(restartTimerRef.current);

    restartTimerRef.current = setTimeout(async () => {
      if (!mountedRef.current) return;

      processingRef.current = false;

      const scanner = scannerRef.current;

      if (scanner && !scanner.isScanning) {
        await startScannerRef.current(
          selectedCamera || { facingMode: "environment" },
        );
      }
    }, 2000);
  }, [selectedCamera]);

  const handleDecoded = useCallback(
    async (decodedText) => {
      if (!decodedText || processingRef.current) return;
      if (blockedTokenRef.current === decodedText) return;

      processingRef.current = true;
      blockedTokenRef.current = decodedText;
      noQrFramesRef.current = 0;

      setCameraRunning(false);
      setCameraError("");
      setResult(null);

      try {
        const scanner = scannerRef.current;

        if (scanner?.isScanning) {
          await scanner.stop();
        }

        if (!mountedRef.current) return;

        setLoading(true);

        try {
          const response = await dispatch(scanEmployeeQR(decodedText)).unwrap();

          if (mountedRef.current) {
            const data = response?.data || response;

            setResult({
              success: data.success !== false,
              action: data.action || "checkin",
              message: data.message || "Attendance recorded successfully.",
              employee: data.employee,
              attendance: data.attendance,
              remainingSeconds: data.remainingSeconds,
            });
          }
        } catch (err) {
          if (mountedRef.current) {
            const data = err?.response?.data || err?.data || err;

            setResult({
              success: false,
              action: data?.action || "error",
              message:
                data?.message ||
                (typeof data === "string" ? data : "QR verification failed."),
              employee: data?.employee,
              attendance: data?.attendance,
              remainingSeconds: data?.remainingSeconds,
            });
          }
        } finally {
          if (mountedRef.current) {
            setLoading(false);
            scheduleRestart();
          }
        }
      } catch (err) {
        console.error("QR scanner error:", err);

        if (mountedRef.current) {
          setResult({
            success: false,
            action: "error",
            message: "Unable to process QR code. Please try again.",
          });

          setLoading(false);
          scheduleRestart();
        }
      }
    },
    [dispatch, scheduleRestart],
  );

  const handleDecodedRef = useRef(handleDecoded);
  handleDecodedRef.current = handleDecoded;

  const initializeScanner = useCallback(async () => {
    try {
      const available = await Html5Qrcode.getCameras();

      if (!mountedRef.current) return;

      if (!available.length) {
        throw new Error("No camera found on this device.");
      }

      setCameras(available);

      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

      const backCamera = available.find((camera) =>
        /back|rear|environment/i.test(camera.label),
      );

      const preferred = isMobile ? backCamera || available[0] : available[0];

      setSelectedCamera(preferred.id);

      const started = await startScanner(preferred.id);

      if (!started && mountedRef.current) {
        await startScanner({ facingMode: "environment" });
      }
    } catch (err) {
      if (mountedRef.current) {
        setCameraError(
          err?.message ||
            "Camera permission required. Please allow camera access.",
        );
        setCameraLoading(false);
      }
    }
  }, [startScanner]);

  useEffect(() => {
    mountedRef.current = true;

    const scanner = new Html5Qrcode(SCANNER_ID, {
      verbose: false,
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
    });

    scannerRef.current = scanner;

    initializeScanner();

    return () => {
      mountedRef.current = false;
      clearTimeout(restartTimerRef.current);

      const cleanup = async () => {
        try {
          if (scanner.isScanning) {
            await scanner.stop();
          }

          await scanner.clear();
        } catch (err) {
          console.error("Scanner cleanup:", err);
        }

        if (scannerRef.current === scanner) {
          scannerRef.current = null;
        }
      };

      cleanup();
    };
  }, [initializeScanner]);

  useEffect(() => {
    if (!result) return;

    const timer = setTimeout(() => {
      setResult(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [result]);

  const closeResult = () => {
    setResult(null);
  };

  const handleSelectCamera = async (cameraId) => {
    const scanner = scannerRef.current;

    if (!scanner || loading || startingRef.current) return;

    try {
      setCameraLoading(true);
      setCameraRunning(false);

      if (scanner.isScanning) {
        await scanner.stop();
      }

      setSelectedCamera(cameraId);

      const started = await startScanner(cameraId);

      if (!started) {
        setCameraError("Selected camera could not be started.");
      }
    } catch (err) {
      setCameraError(err?.message || "Camera switching failed.");
      setCameraLoading(false);
    }
  };

  const handleSwitchCamera = () => {
    if (cameras.length < 2) return;

    const currentIndex = cameras.findIndex(
      (camera) => camera.id === selectedCamera,
    );

    const nextIndex = (currentIndex + 1) % cameras.length;

    handleSelectCamera(cameras[nextIndex].id);
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setCameraError("Please select a valid QR image.");
      return;
    }

    if (loading || imageLoading || processingRef.current) return;

    const scanner = scannerRef.current;

    if (!scanner) return;

    try {
      setImageLoading(true);
      setCameraError("");

      if (scanner.isScanning) {
        await scanner.stop();
      }

      // First try original image; if blurry/low-contrast, try contrast-enhanced image
      let decodedText;
      try {
        decodedText = await scanner.scanFile(file, false);
      } catch {
        const enhancedFile = await enhanceImageForQR(file);
        decodedText = await scanner.scanFile(enhancedFile, false);
      }

      await handleDecoded(decodedText);
    } catch {
      setResult({
        success: false,
        action: "error",
        message: "QR code could not be detected in this image.",
      });

      scheduleRestart();
    } finally {
      if (mountedRef.current) {
        setImageLoading(false);
      }
    }
  };

  const isWait =
    result?.action === "wait" || result?.action === "already_checked_in";

  const isCheckout = result?.action === "checkout";

  const isSuccess = result?.success === true;

  return (
    <div className="flex min-h-screen flex-col bg-[#F4FBF7] p-3 sm:p-4 lg:h-screen lg:overflow-hidden">
      <style>{`
        #${SCANNER_ID} {
          width: 100%;
          height: 100%;
          border: none !important;
        }
        #${SCANNER_ID} video {
          width: 100% !important;
          height: 100% !important;
          max-height: 100% !important;
          object-fit: cover !important;
          border-radius: 12px;
          filter: contrast(1.18) brightness(1.03);
        }
        #${SCANNER_ID}__scan_region {
          min-height: 100% !important;
          height: 100% !important;
        }
        #${SCANNER_ID}__dashboard {
          display: none !important;
        }
      `}</style>

      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-3.5 lg:min-h-0 lg:grid-cols-12">
        {/* LEFT COLUMN: LIVE CAMERA SCANNER */}
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm lg:col-span-7">
          <div className="flex shrink-0 items-center justify-between border-b border-emerald-100 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-2.5 text-white">
            <div className="flex items-center gap-2 text-xs font-bold sm:text-sm">
              <Camera size={16} />
              <span>Live Camera Scanner</span>
            </div>

            {cameraRunning && !loading ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-200" />
                Live Ready
              </span>
            ) : (
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                {loading ? "Verifying" : cameraLoading ? "Starting" : "Standby"}
              </span>
            )}
          </div>

          <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden bg-slate-950 p-2">
            <div id={SCANNER_ID} className="h-full w-full" />

            {cameraLoading && (
              <div className="absolute inset-2 flex flex-col items-center justify-center gap-2 rounded-xl bg-slate-950/85 text-xs text-emerald-200 backdrop-blur-xs">
                <RefreshCw
                  size={20}
                  className="animate-spin text-emerald-400"
                />
                <span>Starting camera...</span>
              </div>
            )}

            {loading && (
              <div className="absolute inset-2 flex flex-col items-center justify-center gap-2 rounded-xl bg-slate-950/80 text-xs font-semibold text-emerald-200 backdrop-blur-xs">
                <RefreshCw
                  size={20}
                  className="animate-spin text-emerald-400"
                />
                <span>Verifying employee attendance...</span>
              </div>
            )}

            {imageLoading && (
              <div className="absolute inset-2 flex flex-col items-center justify-center gap-2 rounded-xl bg-slate-950/80 text-xs font-semibold text-emerald-200 backdrop-blur-xs">
                <RefreshCw
                  size={20}
                  className="animate-spin text-emerald-400"
                />
                <span>Reading QR image (auto-enhancing)...</span>
              </div>
            )}
          </div>

          {cameraError && (
            <div className="shrink-0 border-t border-rose-200 bg-rose-50 px-4 py-2 text-xs font-medium text-rose-600">
              {cameraError}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: HEADING, INFO & ACTIONS */}
        <div className="flex min-h-0 flex-col justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm lg:col-span-5">
          <div className="space-y-3">
            {/* Heading Block */}
            <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-[#F4FBF7] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-600 to-emerald-600 text-white shadow-sm">
                <QrCode size={20} />
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <Sparkles size={10} />
                  Pharma Attendance
                </span>
                <h1 className="mt-1 text-base font-bold tracking-tight text-slate-800 sm:text-lg">
                  QR Attendance Scanner
                </h1>
                <p className="text-[11px] leading-4 text-slate-500">
                  Hold employee QR steady in view or upload a photo to mark
                  check-in / check-out.
                </p>
              </div>
            </div>

            {/* Info & Blur-Read Notes */}
            <div className="space-y-2 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                Scanner Info
              </p>

              <div className="flex items-start gap-2 text-[11px] text-slate-600">
                <ScanLine
                  size={14}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <span>
                  Supports slightly blurred or low-contrast QR images with
                  automatic contrast boost.
                </span>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-slate-600">
                <ShieldCheck
                  size={14}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <span>
                  Scanner pauses during verification and auto-resumes after
                  recording.
                </span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-2.5 border-t border-emerald-100 pt-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading || imageLoading || cameraLoading}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:opacity-50"
              >
                <ImagePlus size={15} />
                Scan from Image
              </button>

              <button
                type="button"
                onClick={handleSwitchCamera}
                disabled={cameras.length < 2 || cameraLoading || loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100/70 disabled:opacity-50"
              >
                <SwitchCamera size={15} />
                Switch Camera
              </button>
            </div>

            {cameras.length > 1 && (
              <select
                value={selectedCamera}
                onChange={(e) => handleSelectCamera(e.target.value)}
                disabled={cameraLoading || loading}
                className="w-full rounded-xl border border-emerald-200/90 bg-emerald-50/30 px-3 py-2 text-xs text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white"
              >
                {cameras.map((camera, index) => (
                  <option key={camera.id} value={camera.id}>
                    {camera.label || `Camera ${index + 1}`}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* COMPACT ATTENDANCE RESULT POPUP */}
      {result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={closeResult}
              className="absolute right-3 top-3 z-10 rounded-lg bg-white/85 p-1 text-slate-600 shadow-sm ring-1 ring-slate-200/70 transition hover:bg-white hover:text-slate-900"
            >
              <X size={15} />
            </button>

            <div
              className={`border-b px-4 py-3.5 text-center ${
                isSuccess
                  ? isCheckout
                    ? "border-blue-100 bg-gradient-to-b from-blue-50 to-white"
                    : "border-emerald-100 bg-gradient-to-b from-emerald-50 to-white"
                  : isWait
                    ? "border-amber-100 bg-gradient-to-b from-amber-50 to-white"
                    : "border-rose-100 bg-gradient-to-b from-rose-50 to-white"
              }`}
            >
              <div
                className={`mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl shadow-sm ring-1 ${
                  isSuccess
                    ? isCheckout
                      ? "bg-blue-100/80 text-blue-600 ring-blue-200"
                      : "bg-emerald-100/80 text-emerald-600 ring-emerald-200"
                    : isWait
                      ? "bg-amber-100/80 text-amber-600 ring-amber-200"
                      : "bg-rose-100/80 text-rose-600 ring-rose-200"
                }`}
              >
                {isSuccess ? (
                  <CheckCircle2 size={24} />
                ) : isWait ? (
                  <Clock3 size={24} />
                ) : (
                  <XCircle size={24} />
                )}
              </div>

              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                  isSuccess
                    ? isCheckout
                      ? "bg-blue-100 text-blue-700"
                      : "bg-emerald-100 text-emerald-700"
                    : isWait
                      ? "bg-amber-100 text-amber-700"
                      : "bg-rose-100 text-rose-700"
                }`}
              >
                {isSuccess
                  ? isCheckout
                    ? "Shift Out"
                    : "Shift In"
                  : isWait
                    ? "Cooldown"
                    : "Alert"}
              </span>

              <h2 className="mt-1 text-base font-bold tracking-tight text-slate-800">
                {isSuccess
                  ? isCheckout
                    ? "Check-out Successful!"
                    : "Check-in Successful!"
                  : isWait
                    ? "Already Checked In"
                    : "Attendance Not Completed"}
              </h2>

              <p className="mt-0.5 text-[11px] leading-4 text-slate-600">
                {result.message}
              </p>
            </div>

            <div className="space-y-2.5 p-3.5">
              {result.employee && (
                <div className="rounded-xl border border-emerald-200/80 bg-white p-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                      {result.employee.profileImage ? (
                        <img
                          src={result.employee.profileImage}
                          alt={result.employee.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound size={20} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-xs font-bold text-slate-800">
                        {result.employee.name}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                          ID: {result.employee.employeeId}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {result.employee.designation || "Employee"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {result.attendance && (
                    <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-emerald-100/80 pt-2.5">
                      <div className="rounded-lg border border-emerald-100/80 bg-[#F4FBF7] px-2.5 py-1.5">
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-emerald-700/80">
                          Check-in
                        </p>
                        <p className="mt-0.5 text-[11px] font-bold text-slate-800">
                          {result.attendance.checkIn
                            ? new Date(
                                result.attendance.checkIn,
                              ).toLocaleTimeString()
                            : "—"}
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-200/70 bg-slate-50/80 px-2.5 py-1.5">
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500">
                          Check-out
                        </p>
                        <p className="mt-0.5 text-[11px] font-bold text-slate-800">
                          {result.attendance.checkOut
                            ? new Date(
                                result.attendance.checkOut,
                              ).toLocaleTimeString()
                            : "Pending"}
                        </p>
                      </div>
                    </div>
                  )}

                  {isWait && result.remainingSeconds > 0 && (
                    <div className="mt-2 rounded-lg border border-amber-200/80 bg-amber-50 px-2.5 py-1.5 text-center text-[11px] font-semibold text-amber-700">
                      Please wait {result.remainingSeconds} seconds before
                      check-out.
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200/70 bg-white px-3 py-2 text-[10px] font-medium text-slate-600 shadow-sm">
                <RefreshCw
                  size={12}
                  className="animate-spin text-emerald-600"
                />
                Camera will restart automatically...
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
