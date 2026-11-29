import React, { useState } from "react";
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pill,
  Stethoscope,
  FlaskConical,
  Activity,
  HeartPulse,
  ClipboardCheck,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginUser, clearAuthError } from "../../StoreAndHooks/AuthSlice";

export default function AdminLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { settings } = useSelector((state) => state.businessSettings || {});
  const business = settings?.businessDetails || {};
  const { loading, error, success } = useSelector((state) => state.auth || {});

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleLogin = async (e) => {
    e.preventDefault();
    dispatch(clearAuthError());

    const result = await dispatch(
      loginUser({
        identifier: email,
        password,
      }),
    );

    if (loginUser.fulfilled.match(result)) {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#F4FBF7] font-sans text-slate-800 selection:bg-emerald-200 selection:text-emerald-900">
      {/* Custom Keyframe Animations */}
      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-14px) rotate(6deg); }
        }
        @keyframes floatReverse {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(12px) rotate(-6deg); }
        }
        @keyframes shimmerSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-float-slow {
          animation: floatSlow 6s ease-in-out infinite;
        }
        .animate-float-reverse {
          animation: floatReverse 7s ease-in-out infinite;
        }
        .animate-shimmer {
          animation: shimmerSweep 2.6s infinite;
        }
      `}</style>

      {/* Soft Medical Grid & Ambient Emerald Glows */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] opacity-[0.18] [background-size:24px_24px]" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute -bottom-28 right-0 h-[28rem] w-[28rem] rounded-full bg-green-400/20 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-teal-300/15 blur-3xl" />

      {/* Floating Decorative Pharmacy Icons */}
      <div className="pointer-events-none absolute left-10 top-28 hidden text-emerald-500/20 lg:block animate-float-slow">
        <Pill className="h-14 w-14" />
      </div>
      <div className="pointer-events-none absolute bottom-24 left-1/3 hidden text-green-600/15 lg:block animate-float-reverse">
        <FlaskConical className="h-12 w-12" />
      </div>
      <div className="pointer-events-none absolute right-14 top-28 hidden text-emerald-600/15 lg:block animate-float-reverse">
        <HeartPulse className="h-14 w-14" />
      </div>

      {/* Top Green Pharmacy Navbar */}
      <header className="relative z-10 w-full border-b border-emerald-200/80 bg-white/80 px-6 py-4 backdrop-blur-md lg:px-16">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="group flex cursor-pointer items-center space-x-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-md shadow-emerald-600/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              {business.logo ? (
                <img
                  src={business.logo}
                  alt="Business logo"
                  className="max-h-7 max-w-7 object-contain"
                />
              ) : (
                <Pill className="h-5 w-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="bg-gradient-to-r from-green-800 via-emerald-700 to-green-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl">
                  {business.businessName || "HissabPro"}
                </span>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Pharmacy ERP
                </span>
              </div>
              <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Clinical Inventory, POS &amp; Medical Ledger Console
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
              DRAP &amp; Audit Compliant
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 py-10 lg:grid-cols-12 lg:gap-12 lg:py-12">
        {/* Left Pharmacy Brand & Feature Showcase */}
        <div className="space-y-6 text-center lg:col-span-7 lg:text-left animate-in fade-in slide-in-from-left-6 duration-700">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-emerald-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-green-600 animate-pulse" />
            <span>Smart Pharmacy Management 2026</span>
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Command Center for{" "}
            <span className="bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 bg-clip-text text-transparent">
              Pharmacy &amp; Care
            </span>
          </h1>

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0">
            Track batch expiries, manage strips &amp; dosage forms, dispense
            prescriptions at POS, and reconcile supplier ledgers with precision.
          </p>

          {/* Animated Pharmacy Feature Pills */}
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
            <div className="group rounded-2xl border border-emerald-100 bg-white/90 p-3.5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                <FlaskConical className="h-4 w-4" />
              </div>
              <p className="text-xs font-bold text-slate-800">
                Formula &amp; Batch Control
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Salts, therapeutic classes &amp; expiry alerts
              </p>
            </div>

            <div className="group rounded-2xl border border-emerald-100 bg-white/90 p-3.5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-green-50 text-green-600 transition-colors group-hover:bg-green-600 group-hover:text-white">
                <Stethoscope className="h-4 w-4" />
              </div>
              <p className="text-xs font-bold text-slate-800">
                Fast Rx Dispensing
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Strip-to-tablet POS billing &amp; returns
              </p>
            </div>

            <div className="group rounded-2xl border border-emerald-100 bg-white/90 p-3.5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                <ClipboardCheck className="h-4 w-4" />
              </div>
              <p className="text-xs font-bold text-slate-800">
                Live Stock Ledger
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Real-time PKR accounting &amp; audit trail
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-1 text-xs font-semibold text-emerald-800 lg:justify-start">
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-600" />
              </span>
              Dispensary Server: Online
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-slate-600 shadow-sm">
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
              Encrypted Session
            </div>
          </div>
        </div>

        {/* Right Sign-In Card */}
        <div className="w-full lg:col-span-5 animate-in fade-in zoom-in-95 duration-500">
          <div className="overflow-hidden rounded-3xl border border-emerald-200/90 bg-white shadow-[0_20px_50px_rgba(16,185,129,0.14)] transition-all duration-300 hover:border-emerald-300">
            {/* Green Top Card Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-7 py-6 text-white">
              <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                  <ShieldCheck className="h-6 w-6 text-white" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-50 ring-1 ring-white/25">
                    Authorized Staff Only
                  </span>
                  <h2 className="mt-1 text-xl font-bold tracking-tight">
                    Pharmacist &amp; Admin Sign In
                  </h2>
                </div>
              </div>
            </div>

            <div className="p-7 sm:p-8">
              {success ? (
                <div className="space-y-4 py-10 text-center animate-in fade-in zoom-in-95 duration-300">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600 shadow-sm">
                    <CheckCircle2 className="h-9 w-9 animate-bounce text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Access Granted!
                  </h3>
                  <p className="text-xs text-slate-500">
                    Opening Pharmacy Management Console...
                  </p>
                  <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-emerald-100">
                    <div className="h-full w-full animate-pulse rounded-full bg-gradient-to-r from-green-600 via-emerald-500 to-green-400" />
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLogin} className="space-y-5">
                  {error && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 animate-in fade-in slide-in-from-top-2 duration-200"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                        Username / Email{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <div className="group relative">
                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-emerald-600 transition-transform duration-200 group-focus-within:scale-110">
                          <Mail className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="pharmacist@pharmacy.com"
                          className="w-full rounded-xl border border-emerald-200/90 bg-emerald-50/30 py-3 pl-10 pr-4 text-xs font-medium text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="group relative">
                        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-emerald-600 transition-transform duration-200 group-focus-within:scale-110">
                          <Lock className="h-4 w-4" />
                        </span>
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full rounded-xl border border-emerald-200/90 bg-emerald-50/30 py-3 pl-10 pr-11 text-xs font-medium text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition-colors hover:text-emerald-700"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-0.5 text-xs">
                    <label className="group flex cursor-pointer items-center space-x-2 select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 cursor-pointer rounded border-emerald-300 text-green-600 accent-green-600 focus:ring-emerald-500/20"
                      />
                      <span className="font-medium text-slate-600 transition-colors group-hover:text-emerald-800">
                        Remember this terminal
                      </span>
                    </label>

                    <a
                      href="#forgot"
                      onClick={(e) => e.preventDefault()}
                      className="font-semibold text-emerald-700 transition-colors hover:text-green-800 hover:underline"
                    >
                      Forgot Password?
                    </a>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative flex w-full items-center justify-center space-x-2 overflow-hidden rounded-xl bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-emerald-600/25 transition-all duration-300 hover:scale-[1.01] hover:from-green-800 hover:via-emerald-700 hover:to-green-600 hover:shadow-emerald-600/40 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-70"
                  >
                    <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:animate-shimmer" />
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-white" />
                        <span>Verifying Credentials...</span>
                      </>
                    ) : (
                      <>
                        <span>Access Pharmacy Console</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </>
                    )}
                  </button>

                  <div className="border-t border-emerald-100 pt-3 text-center">
                    <p className="text-[11px] font-medium text-slate-400">
                      Protected by {business.businessName || "HissabPro"}{" "}
                      Medical Security &copy; 2026
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full border-t border-emerald-200/70 bg-white/70 py-4 text-center text-[11px] font-medium text-slate-500 backdrop-blur-sm">
        <p>
          {business.businessName || "HissabPro"} Pharmacy ERP • Authorized
          Medical Personnel Only • All Access Logs Monitored
        </p>
      </footer>
    </div>
  );
}
