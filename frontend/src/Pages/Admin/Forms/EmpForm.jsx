import { useEffect, useState } from "react";
import {
  X,
  Upload,
  UserRound,
  Loader2,
  Pill,
  BadgeCheck,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  Clock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const initialForm = {
  employeeId: "",
  name: "",
  designation: "",
  phone: "",
  email: "",
  joiningDate: "",
  shift: "",
  status: "active",
};

const PHARMACY_ROLES = [
  "Chief Pharmacist",
  "Dispensing Pharmacist",
  "Pharmacy Technician",
  "Inventory Specialist",
  "Billing & Counter Staff",
];

export default function EmployeeFormModal({
  open,
  onClose,
  onSubmit,
  employee,
  shifts = [],
  loading = false,
}) {
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!open) {
      setMounted(false);
      return;
    }

    setForm({
      employeeId: employee?.employeeId || "",
      name: employee?.name || "",
      designation: employee?.designation || "",
      phone: employee?.phone || "",
      email: employee?.email || "",
      joiningDate: employee?.joiningDate
        ? new Date(employee.joiningDate).toISOString().split("T")[0]
        : "",
      shift: employee?.shift?._id || employee?.shift || "",
      status: employee?.status || "active",
    });
    setImage(null);
    setPreview(employee?.profileImage || "");

    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, [open, employee]);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, profileImage: image || undefined });
  };

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  const labelClass = "mb-1.5 block text-[11px] font-semibold text-slate-700";

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm transition-opacity duration-200 ${
        mounted ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className={`relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl transition-all duration-300 ease-out ${
          mounted
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-4 scale-95 opacity-0"
        }`}
      >
        {/* Top Green Pharmacy Banner Header */}
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3.5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm transition-transform duration-300 hover:scale-105">
                <Pill className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-sm font-bold tracking-tight">
                    {employee ? "Update Pharmacy Staff" : "Add Pharmacy Staff"}
                  </h2>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-white/25">
                    Pharmacy Team
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-emerald-100">
                  Manage pharmacists, dispensing staff, shifts, and duty status.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition-all duration-200 hover:rotate-90 hover:bg-white/20 hover:text-white disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
            {/* Profile Photo Card */}
            <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm transition-all duration-200 hover:border-emerald-200 sm:flex-row">
              <div className="flex items-center gap-3.5">
                <div className="group relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-200/80 bg-emerald-50 shadow-inner transition-transform duration-300 hover:scale-105">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Staff preview"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  ) : (
                    <UserRound className="h-7 w-7 text-emerald-600" />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800">
                      Staff Photo
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      ID Badge
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Upload a clear photo for pharmacy duty &amp; staff records.
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Supports JPG, PNG, or WEBP
                  </p>
                </div>
              </div>

              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-[11px] font-semibold text-emerald-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-100 hover:shadow-sm active:translate-y-0">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={loading}
                  onChange={handleImage}
                  className="hidden"
                />
              </label>
            </div>

            {/* Identity & Role Card */}
            <div className="rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/60 to-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  <Sparkles className="h-3 w-3 text-green-600" />
                  Staff Identity &amp; Pharmacy Role
                </span>
                <span className="rounded-full bg-green-100/80 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                  Required *
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Employee ID <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <BadgeCheck className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      name="employeeId"
                      value={form.employeeId}
                      onChange={handleChange}
                      placeholder="e.g. PH-101"
                      required
                      disabled={loading}
                      className={`${inputClass} font-mono uppercase`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter staff name"
                      required
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Designation / Role <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      name="designation"
                      value={form.designation}
                      onChange={handleChange}
                      placeholder="e.g. Dispensing Pharmacist"
                      required
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {PHARMACY_ROLES.map((role) => {
                      const active =
                        form.designation.toLowerCase() === role.toLowerCase();
                      return (
                        <button
                          key={role}
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, designation: role }))
                          }
                          className={`rounded-lg border px-2 py-0.5 text-[10px] font-medium transition-all duration-150 ${
                            active
                              ? "border-green-600 bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm"
                              : "border-emerald-100 bg-emerald-50/50 text-slate-600 hover:border-emerald-300 hover:bg-emerald-100/60 hover:text-emerald-800"
                          }`}
                        >
                          {role}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact & Shift Schedule Card */}
            <div className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Contact &amp; Duty Schedule
                </span>
                <span className="text-[10px] font-semibold text-emerald-700">
                  Shift Assignment
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600/80" />
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="0300-0000000"
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Email Address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600/80" />
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="pharmacist@pharmacy.pk"
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Joining Date</label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <input
                      type="date"
                      name="joiningDate"
                      value={form.joiningDate}
                      onChange={handleChange}
                      disabled={loading}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Assign Shift</label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-600" />
                    <select
                      name="shift"
                      value={form.shift}
                      onChange={handleChange}
                      disabled={loading}
                      className={inputClass}
                    >
                      <option value="">Select Shift</option>
                      {shifts
                        .filter((shift) => shift.status === "active")
                        .map((shift) => (
                          <option key={shift._id} value={shift._id}>
                            {shift.name} ({shift.startTime} - {shift.endTime})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between rounded-xl border border-emerald-100/80 bg-emerald-50/40 px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <div>
                        <p className="text-xs font-semibold text-slate-700">
                          Duty Status
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Active staff can be scheduled for counter &amp;
                          pharmacy shifts
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-colors ${
                          form.status === "active"
                            ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                            : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            form.status === "active"
                              ? "animate-pulse bg-green-600"
                              : "bg-slate-400"
                          }`}
                        />
                        {form.status === "active" ? "Active" : "Inactive"}
                      </span>

                      <select
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                        disabled={loading}
                        className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-emerald-500"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition-all duration-200 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-green-700 hover:via-emerald-700 hover:to-green-600 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {employee ? "Update Staff" : "Save Staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
