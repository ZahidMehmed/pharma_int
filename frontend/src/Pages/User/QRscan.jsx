import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Html5Qrcode } from "html5-qrcode";
import {
  QrCode,
  Camera,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock3,
  UserRound,
  SwitchCamera,
} from "lucide-react";
import {
  scanEmployeeQR,
  clearQRAttendance,
  clearQRMessage,
} from "../../StoreAndHooks/QRslice";

export default function QRScanner() {
  const dispatch = useDispatch();
  const scannerRef = useRef(null);
  const processingRef = useRef(false);
  const mountedRef = useRef(false);

  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraRunning, setCameraRunning] = useState(false);
  const [cameraFacing, setCameraFacing] = useState("environment");
  const [cameraList, setCameraList] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");

  const {
    loading,
    employee,
    attendance,
    action,
    error,
    success,
    remainingSeconds,
  } = useSelector((state) => state.qrAttendance || {});

  const handleDecoded = useCallback(
    async (decodedText) => {
      if (processingRef.current) return;

      processingRef.current = true;
      setCameraRunning(false);
      dispatch(clearQRMessage());

      try {
        if (scannerRef.current?.isScanning) {
          await scannerRef.current.stop();
        }

        await dispatch(scanEmployeeQR(decodedText));
      } catch (err) {
        console.error("QR scan error:", err);
      }
    },
    [dispatch],
  );

  const stopScanner = async () => {
    const scanner = scannerRef.current;

    if (scanner?.isScanning) {
      try {
        await scanner.stop();
      } catch (err) {
        console.error("Camera stop error:", err);
      }
    }

    setCameraRunning(false);
  };

  const startScanner = useCallback(
    async (cameraConfig = cameraFacing) => {
      if (cameraLoading || loading) return;

      try {
        setCameraError("");
        setCameraLoading(true);
        setCameraRunning(false);

        const scanner = scannerRef.current;

        if (!scanner) {
          throw new Error("Scanner initialize nahi hua. Page refresh karein.");
        }

        if (scanner.isScanning) {
          await scanner.stop();
        }

        await scanner.start(
          cameraConfig,
          {
            fps: 10,
            qrbox: (viewWidth, viewHeight) => {
              const size = Math.min(viewWidth, viewHeight, 260);
              return {
                width: size,
                height: size,
              };
            },
            aspectRatio: 1,
            disableFlip: false,
          },
          handleDecoded,
          () => {},
        );

        setCameraFacing(cameraConfig);
        setCameraRunning(true);
      } catch (err) {
        console.error("Camera start error:", err);

        setCameraError(
          err?.message ||
            "Camera access nahi mil saka. Browser settings mein camera permission allow karein.",
        );
      } finally {
        setCameraLoading(false);
      }
    },
    [cameraFacing, cameraLoading, loading, handleDecoded],
  );

  const switchCamera = async () => {
    const nextCamera = cameraFacing === "environment" ? "user" : "environment";

    await startScanner(nextCamera);
  };

  useEffect(() => {
    mountedRef.current = true;
    dispatch(clearQRAttendance());

    const scanner = new Html5Qrcode("employee-qr-reader", {
      verbose: false,
    });

    scannerRef.current = scanner;

    const initialize = async () => {
      try {
        setCameraLoading(true);
        setCameraError("");

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1,
            disableFlip: false,
          },
          handleDecoded,
          () => {},
        );

        if (!mountedRef.current) {
          if (scanner.isScanning) await scanner.stop();
          return;
        }

        setCameraFacing("environment");
        setCameraRunning(true);

        const cameras = await Html5Qrcode.getCameras();

        if (mountedRef.current && cameras?.length) {
          setCameraList(cameras);
        }
      } catch (err) {
        console.error("Camera initialization error:", err);

        if (mountedRef.current) {
          setCameraError(
            err?.message ||
              "Mobile camera open nahi ho saka. Camera permission allow karein.",
          );
        }
      } finally {
        if (mountedRef.current) {
          setCameraLoading(false);
        }
      }
    };

    initialize();

    return () => {
      mountedRef.current = false;

      const cleanup = async () => {
        try {
          if (scanner.isScanning) {
            await scanner.stop();
          }

          await scanner.clear();
        } catch (err) {
          console.error("Scanner cleanup error:", err);
        }

        if (scannerRef.current === scanner) {
          scannerRef.current = null;
        }
      };

      cleanup();
    };
  }, [dispatch, handleDecoded]);

  const handleScanAgain = async () => {
    processingRef.current = false;
    dispatch(clearQRAttendance());
    await startScanner(cameraFacing);
  };

  const handleSelectCamera = async (cameraId) => {
    setSelectedCamera(cameraId);

    try {
      setCameraLoading(true);
      setCameraError("");

      const scanner = scannerRef.current;

      if (scanner?.isScanning) {
        await scanner.stop();
      }

      await scanner.start(
        cameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1,
          disableFlip: false,
        },
        handleDecoded,
        () => {},
      );

      setCameraRunning(true);
    } catch (err) {
      setCameraError(err?.message || "Selected camera start nahi ho saka.");
    } finally {
      setCameraLoading(false);
    }
  };

  return (
    <div className="min-h-screen space-y-5 bg-[#F4FBF7] p-3 sm:p-5 lg:p-6">
      <style>{`
        #employee-qr-reader {
          width: 100%;
          border: none !important;
        }
        #employee-qr-reader video {
          width: 100% !important;
          height: 380px !important;
          object-fit: cover !important;
          border-radius: 12px;
        }
        #employee-qr-reader__scan_region {
          min-height: 280px;
        }
        #employee-qr-reader__dashboard {
          padding: 10px;
        }
        #employee-qr-reader__dashboard button {
          background: #16A34A;
          color: white;
          padding: 8px 14px;
          border-radius: 8px;
          margin: 5px;
        }
        #employee-qr-reader__header_message {
          color: white;
        }
      `}</style>

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
          <QrCode size={25} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
            QR Attendance Scanner
          </h1>
          <p className="text-xs text-slate-500">
            Mobile camera se employee attendance mark karein
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[#D1FAE5] bg-white shadow-sm">
        <div className="border-b border-emerald-100 bg-[#ECFDF5] px-5 py-4">
          <div className="flex items-center gap-2">
            <Camera size={19} className="text-emerald-700" />
            <h2 className="font-bold text-slate-800">Mobile Camera Scanner</h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Employee ka QR code camera ke saamne rakhein
          </p>
        </div>

        <div className="p-4 sm:p-5">
          <div className="overflow-hidden rounded-xl border border-emerald-100 bg-slate-900 p-2">
            <div id="employee-qr-reader" className="w-full" />
          </div>

          {cameraLoading && (
            <p className="mt-3 text-center text-sm text-slate-500">
              Mobile camera starting...
            </p>
          )}

          {cameraError && (
            <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">
              {cameraError}
            </div>
          )}

          {cameraRunning && !loading && (
            <p className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Back camera active - Ready to scan
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={switchCamera}
              disabled={cameraLoading || loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 disabled:opacity-50"
            >
              <SwitchCamera size={17} />
              Switch Camera
            </button>

            {cameraList.length > 1 && (
              <select
                value={selectedCamera}
                onChange={(e) => handleSelectCamera(e.target.value)}
                className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-3 text-sm text-slate-700"
              >
                <option value="">Select Camera</option>
                {cameraList.map((camera) => (
                  <option key={camera.id} value={camera.id}>
                    {camera.label || "Camera"}
                  </option>
                ))}
              </select>
            )}
          </div>

          {loading && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
              <RefreshCw size={16} className="animate-spin" />
              Processing attendance...
            </div>
          )}

          {success && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 size={20} />
                <p className="font-bold">{success}</p>
              </div>
              <p className="mt-1 text-sm text-emerald-700">
                {action === "checkin"
                  ? "Employee check-in successfully marked."
                  : "Employee check-out successfully marked."}
              </p>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4">
              <div className="flex items-center gap-2 text-rose-700">
                <XCircle size={20} />
                <p className="font-bold">{error}</p>
              </div>
              {action === "wait" && remainingSeconds > 0 && (
                <p className="mt-2 flex items-center gap-2 text-sm text-rose-600">
                  <Clock3 size={15} />
                  Please wait {remainingSeconds} seconds before check-out.
                </p>
              )}
            </div>
          )}

          {employee && (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-100 bg-[#F4FBF7] p-3">
              <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-emerald-700">
                {employee.profileImage ? (
                  <img
                    src={employee.profileImage}
                    alt={employee.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={21} />
                )}
              </div>
              <div>
                <p className="font-bold text-slate-800">{employee.name}</p>
                <p className="text-xs text-slate-500">
                  {employee.employeeId} · {employee.designation}
                </p>
              </div>
              <span className="ml-auto rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                {action === "checkin" ? "Check In" : "Check Out"}
              </span>
            </div>
          )}

          {attendance && (
            <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 p-3">
              <div>
                <p className="text-xs text-slate-500">Check In</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {attendance.checkIn
                    ? new Date(attendance.checkIn).toLocaleTimeString()
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Check Out</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {attendance.checkOut
                    ? new Date(attendance.checkOut).toLocaleTimeString()
                    : "Pending"}
                </p>
              </div>
            </div>
          )}

          {!cameraRunning && !cameraLoading && (
            <button
              onClick={handleScanAgain}
              disabled={loading}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#059669] px-4 py-3 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Scan Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
