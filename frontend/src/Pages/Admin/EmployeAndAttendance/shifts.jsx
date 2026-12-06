import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  Clock3,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Users,
  CalendarDays,
  Coffee,
  Moon,
} from "lucide-react";

import {
  getShifts,
  createShift,
  updateShift,
  deleteShift,
  clearShiftError,
  clearShiftSuccess,
} from "../../../StoreAndHooks/slices/EmpAndAttend/shiftSlice";

import ShiftFormModal from "../Forms/shiftForm";
import DeleteModal from "../viewModals/DeleteModal";
import Pagination from "../../../components/Pagination";

export default function ShiftManagement() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    shifts = [],
    pagination = {},
    loading,
    actionLoading,
    error,
  } = useSelector((state) => state.shift || {});

  const { settings } = useSelector((state) => state.businessSettings || {});
  const preferences = settings?.systemPreferences || {};

  const limit = Number(preferences.paginationLimit) || 10;
  const period = preferences.defaultPeriod || "all";
  const startDate = preferences.customStartDate?.slice(0, 10);
  const endDate = preferences.customEndDate?.slice(0, 10);

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [status, setStatus] = useState(searchParams.get("status") || "all");
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page")) || 1),
  );

  const [formOpen, setFormOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteShiftData, setDeleteShiftData] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);

    if (search.trim()) params.set("search", search.trim());
    else params.delete("search");

    if (status !== "all") params.set("status", status);
    else params.delete("status");

    if (page > 1) params.set("page", String(page));
    else params.delete("page");

    setSearchParams(params, { replace: true });
  }, [search, status, page]);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setStatus(searchParams.get("status") || "all");
    setPage(Math.max(1, Number(searchParams.get("page")) || 1));
  }, [searchParams]);

  const getShiftParams = () => ({
    page,
    limit,
    search: debouncedSearch,
    status,
    period,
    ...(period === "custom" && {
      startDate,
      endDate,
    }),
  });

  const fetchShifts = () => {
    return dispatch(getShifts(getShiftParams()));
  };

  useEffect(() => {
    fetchShifts();
  }, [page, debouncedSearch, status, period, startDate, endDate, limit]);

  const totalItems = Number(pagination?.totalShifts ?? pagination?.total ?? 0);
  const currentLimit = Number(pagination?.limit) || limit;
  const currentPage = Number(pagination?.currentPage) || page;
  const totalPages = Number(pagination?.totalPages) || 1;
  const startIndex = (currentPage - 1) * currentLimit;
  const currentItemsCount = shifts.length;

  const closeForm = () => {
    setFormOpen(false);
    setSelectedShift(null);
    dispatch(clearShiftError());
  };

  const openCreate = () => {
    setSelectedShift(null);
    dispatch(clearShiftError());
    setFormOpen(true);
  };

  const openEdit = (shift) => {
    setSelectedShift(shift);
    dispatch(clearShiftError());
    setFormOpen(true);
  };

  const handleSubmit = async (formData) => {
    const action = selectedShift
      ? updateShift({ id: selectedShift._id, ...formData })
      : createShift(formData);

    const result = await dispatch(action);

    if (result.meta.requestStatus === "fulfilled") {
      closeForm();
      fetchShifts();
      dispatch(clearShiftSuccess());
    }
  };

  const handleStatusChange = async (shift) => {
    const newStatus = shift.status === "active" ? "inactive" : "active";

    const result = await dispatch(
      updateShift({
        id: shift._id,
        status: newStatus,
      }),
    );

    if (result.meta.requestStatus === "fulfilled") {
      fetchShifts();
      dispatch(clearShiftSuccess());
    }
  };

  const handleDelete = async () => {
    if (!deleteShiftData?._id) return;

    const result = await dispatch(deleteShift(deleteShiftData._id));

    if (result.meta.requestStatus === "fulfilled") {
      setDeleteOpen(false);
      setDeleteShiftData(null);
      fetchShifts();
      dispatch(clearShiftSuccess());
    }
  };

  const activeCount = shifts.filter((item) => item.status === "active").length;

  const inactiveCount = shifts.filter(
    (item) => item.status === "inactive",
  ).length;

  const formatDays = (workingDays = []) => {
    if (workingDays.length === 7) return "Every day";
    if (!workingDays.length) return "No days selected";

    return workingDays.map((day) => day.slice(0, 3)).join(", ");
  };

  return (
    <div className="min-h-screen space-y-5 bg-[#F4FBF7] p-3 sm:p-5 lg:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
            <Clock3 size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
              Shift Management
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Manage employee duty timings and attendance rules
            </p>
          </div>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition hover:brightness-95"
        >
          <Plus size={18} />
          Add New Shift
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Shifts</p>
              <h3 className="mt-1 text-2xl font-bold text-slate-800">
                {totalItems}
              </h3>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Clock3 size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Active Shifts
              </p>
              <h3 className="mt-1 text-2xl font-bold text-[#166534]">
                {activeCount}
              </h3>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Users size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Inactive Shifts
              </p>
              <h3 className="mt-1 text-2xl font-bold text-rose-600">
                {inactiveCount}
              </h3>
            </div>
            <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
              <Clock3 size={21} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search shift name..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="all">All Shifts</option>
            <option value="active">Active Shifts</option>
            <option value="inactive">Inactive Shifts</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button
            onClick={() => dispatch(clearShiftError())}
            className="text-lg"
          >
            ×
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#D1FAE5] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
          <div>
            <h2 className="font-bold text-slate-800">Shift Directory</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              All configured employee shifts
            </p>
          </div>

          <button
            onClick={fetchShifts}
            title="Refresh"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left">
            <thead className="bg-[#ECFDF5] text-xs uppercase text-[#166534]">
              <tr>
                <th className="px-4 py-3 font-bold">Shift</th>
                <th className="px-4 py-3 font-bold">Duty Timing</th>
                <th className="px-4 py-3 font-bold">Break / Grace</th>
                <th className="px-4 py-3 font-bold">Working Days</th>
                <th className="px-4 py-3 font-bold">Attendance Rules</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-500">
                    <RefreshCw className="mx-auto mb-2 animate-spin text-emerald-600" />
                    Loading shifts...
                  </td>
                </tr>
              ) : shifts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center">
                    <Clock3 size={32} className="mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">
                      No shifts found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Create your first employee shift
                    </p>
                  </td>
                </tr>
              ) : (
                shifts.map((shift) => (
                  <tr key={shift._id} className="transition hover:bg-[#F8FCF9]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                          {shift.isOvernight ? (
                            <Moon size={19} />
                          ) : (
                            <Clock3 size={19} />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">
                            {shift.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {shift.isOvernight
                              ? "Overnight shift"
                              : "Regular shift"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-700">
                        {shift.startTime} - {shift.endTime}
                      </p>
                      <p className="text-xs text-slate-400">
                        {shift.isOvernight ? "Next day ending" : "Same day"}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <div className="space-y-1 text-xs text-slate-600">
                        <p className="flex items-center gap-1.5">
                          <Coffee size={13} className="text-emerald-600" />
                          Break: {shift.breakMinutes || 0} min
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock3 size={13} className="text-emerald-600" />
                          Grace: {shift.graceMinutes || 0} min
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <CalendarDays size={14} className="text-emerald-600" />
                        {formatDays(shift.workingDays)}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="space-y-1 text-xs">
                        <p className="text-emerald-700">
                          Full: {shift.attendanceRules?.fullDay ?? "—"}%
                        </p>
                        <p className="text-amber-700">
                          Half: {shift.attendanceRules?.halfDay ?? "—"}%
                        </p>
                        <p className="text-slate-500">
                          Quarter: {shift.attendanceRules?.quarterDay ?? "—"}%
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleStatusChange(shift)}
                        disabled={actionLoading}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition disabled:opacity-50 ${
                          shift.status === "active"
                            ? "bg-emerald-50 text-[#166534] hover:bg-emerald-100"
                            : "bg-rose-50 text-rose-600 hover:bg-rose-100"
                        }`}
                      >
                        {shift.status === "active" ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(shift)}
                          title="Edit shift"
                          className="rounded-lg border border-emerald-100 bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-100"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => {
                            setDeleteShiftData(shift);
                            setDeleteOpen(true);
                          }}
                          title="Deactivate shift"
                          className="rounded-lg border border-rose-100 bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 p-3">
          <Pagination
            totalItems={totalItems}
            startIndex={startIndex}
            currentItemsCount={currentItemsCount}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      </div>

      <ShiftFormModal
        open={formOpen}
        onClose={closeForm}
        onSubmit={handleSubmit}
        shift={selectedShift}
        loading={actionLoading}
      />

      <DeleteModal
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteShiftData(null);
        }}
        onConfirm={handleDelete}
        title="Deactivate Shift"
        itemName={deleteShiftData?.name}
        description="Are you sure you want to deactivate this shift? Active employees assigned to this shift may prevent deactivation."
      />
    </div>
  );
}
