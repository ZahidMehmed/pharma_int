import { useState, useEffect, useRef } from "react";
import {
  Menu,
  Bell,
  Moon,
  Sun,
  Mail,
  ShieldCheck,
  ChevronDown,
  Clock,
  Calendar,
} from "lucide-react";

export default function Navbar({
  onMenuClick,
  theme,
  onThemeToggle,
  profile = {},
  hideHeader = false,
}) {
  const [showProfile, setShowProfile] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const dropdownRef = useRef(null);

  const initials = profile?.name?.trim()?.charAt(0)?.toUpperCase() || "A";
  const roleLabel =
    profile?.role?.name || profile?.role || profile?.userType || "Admin";

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === "Escape") setShowProfile(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const hours24 = now.getHours();
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours = String(hours24 % 12 || 12).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const secondsProgress = ((now.getSeconds() + 1) / 60) * 100;

  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  return (
    <header
      className={`sticky top-0 z-20 flex items-center justify-between border-b border-emerald-200/70 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-md transition-transform duration-300 dark:border-emerald-900/50 dark:bg-slate-900/90 sm:px-6 ${
        hideHeader ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
          className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-2 text-emerald-700 transition hover:bg-emerald-100/80 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="hidden items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 lg:flex">
          <span className="h-2 w-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-500 shadow-sm" />
          <span>Pharmacy Workspace</span>
        </div>

        {/* Animated Digital Watch */}
        <div className="relative overflow-hidden rounded-xl border border-emerald-300/60 bg-gradient-to-r from-emerald-950 via-green-900 to-emerald-800 px-3 py-1.5 text-white shadow-sm shadow-emerald-900/15 dark:border-emerald-700/50">
          <div className="pointer-events-none absolute -right-4 -top-4 h-12 w-12 rounded-full bg-emerald-400/20 blur-xl animate-pulse" />

          <div className="relative z-10 flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <Clock size={13} className="hidden text-emerald-300 sm:block" />
            </div>

            <div className="flex items-center gap-1 font-mono text-xs font-bold tracking-tight tabular-nums sm:text-sm">
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 ring-1 ring-white/10">
                {hours}
              </span>
              <span className="animate-pulse text-emerald-300">:</span>
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 ring-1 ring-white/10">
                {minutes}
              </span>
              <span className="animate-pulse text-emerald-300">:</span>
              <span
                key={seconds}
                className="rounded-md bg-emerald-400/20 px-1.5 py-0.5 text-[11px] font-extrabold text-emerald-200 ring-1 ring-emerald-300/30 animate-in fade-in zoom-in-95 duration-200"
              >
                {seconds}
              </span>
              <span className="ml-0.5 text-[10px] font-bold text-emerald-300">
                {period}
              </span>
            </div>

            <div className="hidden items-center gap-1.5 border-l border-white/15 pl-2.5 text-[11px] font-medium text-emerald-100 md:flex">
              <Calendar size={12} className="text-emerald-300" />
              <span>{formattedDate}</span>
            </div>
          </div>

          <div className="relative z-10 mt-1 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-lime-300 via-emerald-300 to-green-400 transition-all duration-500 ease-out"
              style={{ width: `${secondsProgress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <div
          ref={dropdownRef}
          className="relative ml-1 border-l border-emerald-200/80 pl-2.5 dark:border-slate-800 sm:pl-3"
        >
          <button
            type="button"
            onClick={() => setShowProfile((prev) => !prev)}
            aria-expanded={showProfile}
            aria-label="Admin profile menu"
            className="flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 to-green-50/60 p-1 pr-2 text-slate-700 shadow-sm transition hover:border-emerald-300 hover:from-emerald-100/80 hover:to-green-100/60 dark:border-emerald-800/60 dark:from-emerald-950/50 dark:to-slate-800/70 dark:text-slate-200"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-green-600 via-emerald-600 to-green-500 text-xs font-bold text-white shadow-sm shadow-emerald-600/20">
              {initials}
            </div>
            <ChevronDown
              size={14}
              className={`text-emerald-700 transition-transform duration-200 dark:text-emerald-300 ${
                showProfile ? "rotate-180" : ""
              }`}
            />
          </button>

          {showProfile && (
            <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150 dark:border-emerald-900/60 dark:bg-slate-900">
              <div className="bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-sm font-bold text-white ring-1 ring-white/30 backdrop-blur-sm">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold tracking-tight text-white">
                      {profile?.name || "Admin"}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                      <ShieldCheck size={11} />
                      {roleLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F4FBF7] p-3 dark:bg-slate-900">
                <div className="rounded-xl border border-emerald-100 bg-white p-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-800/70">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <Mail size={11} />
                    Email Address
                  </p>
                  <p className="mt-1 break-all text-xs font-medium text-slate-700 dark:text-slate-200">
                    {profile?.email || "Not available"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
