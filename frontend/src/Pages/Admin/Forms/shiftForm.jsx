import { useEffect, useState } from "react";
import { X, Clock3, Loader2 } from "lucide-react";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const initialForm = {
  name: "",
  startTime: "09:00",
  endTime: "17:00",
  isOvernight: false,
  breakMinutes: 60,
  graceMinutes: 5,
  workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
  attendanceRules: {
    fullDay: 90,
    halfDay: 75,
    quarterDay: 50,
  },
  status: "active",
};

export default function ShiftFormModal({
  open,
  onClose,
  onSubmit,
  shift,
  loading = false,
}) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (open) {
      setForm({
        ...initialForm,
        ...shift,
        workingDays: shift?.workingDays || initialForm.workingDays,
        attendanceRules: {
          ...initialForm.attendanceRules,
          ...(shift?.attendanceRules || {}),
        },
      });
    }
  }, [open, shift]);

  if (!open) return null;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100";

  const labelClass = "mb-1.5 block text-xs font-semibold text-slate-600";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleRuleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      attendanceRules: {
        ...prev.attendanceRules,
        [name]: value,
      },
    }));
  };

  const handleDayChange = (day) => {
    setForm((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter((item) => item !== day)
        : [...prev.workingDays, day],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.isOvernight && form.endTime <= form.startTime) {
      return;
    }

    const rules = {
      fullDay: Number(form.attendanceRules.fullDay),
      halfDay: Number(form.attendanceRules.halfDay),
      quarterDay: Number(form.attendanceRules.quarterDay),
    };

    if (rules.fullDay <= rules.halfDay || rules.halfDay <= rules.quarterDay) {
      return;
    }

    onSubmit({
      ...form,
      breakMinutes: Number(form.breakMinutes),
      graceMinutes: Number(form.graceMinutes),
      attendanceRules: rules,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm">
      <div className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-[#F4FBF7] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between bg-[#15803D] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/15 p-2">
              <Clock3 size={21} />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {shift ? "Update Shift" : "Create New Shift"}
              </h2>
              <p className="text-xs text-emerald-100">
                Configure duty timings and attendance rules
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 transition hover:bg-white/15"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-5">
          <section className="rounded-xl border border-[#D1FAE5] bg-white p-4">
            <h3 className="mb-4 text-sm font-bold text-[#166534]">
              Basic Shift Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Shift Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Morning Shift"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Start Time *</label>
                <input
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>End Time *</label>
                <input
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Break Duration (Minutes)</label>
                <input
                  type="number"
                  name="breakMinutes"
                  min="0"
                  value={form.breakMinutes}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Late Grace Time (Minutes)</label>
                <input
                  type="number"
                  name="graceMinutes"
                  min="0"
                  value={form.graceMinutes}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
              <input
                type="checkbox"
                name="isOvernight"
                checked={form.isOvernight}
                onChange={handleChange}
                className="h-4 w-4 accent-emerald-600"
              />
              <span>
                <span className="block text-sm font-semibold text-[#166534]">
                  Overnight Shift
                </span>
                <span className="text-xs text-slate-500">
                  Enable when duty ends on the next day
                </span>
              </span>
            </label>

            {!form.isOvernight && form.endTime <= form.startTime && (
              <p className="mt-2 text-xs text-rose-600">
                End time must be later than start time. Enable overnight for
                next-day shifts.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-[#D1FAE5] bg-white p-4">
            <h3 className="mb-3 text-sm font-bold text-[#166534]">
              Working Days
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {days.map((day) => (
                <label
                  key={day}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    form.workingDays.includes(day)
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={form.workingDays.includes(day)}
                    onChange={() => handleDayChange(day)}
                    className="accent-emerald-600"
                  />
                  {day}
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#D1FAE5] bg-white p-4">
            <h3 className="mb-1 text-sm font-bold text-[#166534]">
              Attendance Rules
            </h3>
            <p className="mb-4 text-xs text-slate-500">
              Minimum working percentage required for each attendance status
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { key: "fullDay", label: "Full Day" },
                { key: "halfDay", label: "Half Day" },
                { key: "quarterDay", label: "Quarter Day" },
              ].map((rule) => (
                <div key={rule.key}>
                  <label className={labelClass}>{rule.label} (%)</label>
                  <input
                    type="number"
                    name={rule.key}
                    min="1"
                    max="100"
                    value={form.attendanceRules[rule.key]}
                    onChange={handleRuleChange}
                    required
                    className={inputClass}
                  />
                </div>
              ))}
            </div>

            {!(
              Number(form.attendanceRules.fullDay) >
                Number(form.attendanceRules.halfDay) &&
              Number(form.attendanceRules.halfDay) >
                Number(form.attendanceRules.quarterDay)
            ) && (
              <p className="mt-2 text-xs text-rose-600">
                Full Day must be greater than Half Day, and Half Day greater
                than Quarter Day.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-[#D1FAE5] bg-white p-4">
            <label className={labelClass}>Shift Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </section>

          <div className="flex justify-end gap-3 border-t border-emerald-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                loading ||
                (!form.isOvernight && form.endTime <= form.startTime) ||
                !(
                  Number(form.attendanceRules.fullDay) >
                    Number(form.attendanceRules.halfDay) &&
                  Number(form.attendanceRules.halfDay) >
                    Number(form.attendanceRules.quarterDay)
                )
              }
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#059669] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {shift ? "Update Shift" : "Save Shift"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
