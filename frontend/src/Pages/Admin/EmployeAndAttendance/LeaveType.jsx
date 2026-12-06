import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  Pencil,
  CalendarDays,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Power,
  PowerOff,
  Clock,
} from "lucide-react";
import {
  getLeaveTypes,
  deleteLeaveType,
  updateLeaveType,
} from "../../../StoreAndHooks/slices/EmpAndAttend/leaveTpyeSlice";
import Pagination from "../../../components/Pagination";
import LeaveTypeFormModal from "../Forms/LeaveTpeform";

export default function LeaveTypeManagement() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    leaveTypes = [],
    pagination = {},
    loading,
  } = useSelector((state) => state.leaveType);

  const search = searchParams.get("search") || "";
  const status = ["active", "inactive", "all"].includes(
    searchParams.get("status"),
  )
    ? searchParams.get("status")
    : "active";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [showForm, setShowForm] = useState(false);
  const [selectedLeaveType, setSelectedLeaveType] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [actionError, setActionError] = useState("");

  const limit = 10;

  const updateParams = (updates, replace = false) => {
    const params = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    setSearchParams(params, { replace });
  };

  const fetchLeaveTypes = () => {
    dispatch(getLeaveTypes({ page, limit, search: search.trim(), status }));
  };

  useEffect(() => {
    fetchLeaveTypes();
  }, [dispatch, page, search, status]);

  const openAddModal = () => {
    setSelectedLeaveType(null);
    setShowForm(true);
  };

  const openEditModal = (item) => {
    setSelectedLeaveType(item);
    setShowForm(true);
  };

  const handleStatusChange = async (item) => {
    if (!item?._id || processingId) return;

    setProcessingId(item._id);
    setActionError("");

    try {
      if (item.status === "active") {
        await dispatch(deleteLeaveType(item._id)).unwrap();
      } else {
        await dispatch(
          updateLeaveType({
            id: item._id,
            data: { status: "active" },
          }),
        ).unwrap();
      }

      fetchLeaveTypes();
    } catch (error) {
      setActionError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to update leave type status",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const totalItems = pagination.totalLeaveTypes || 0;
  const totalPages = pagination.totalPages || 1;
  const startIndex = (page - 1) * limit;

  const activeCount = leaveTypes.filter(
    (item) => item.status === "active",
  ).length;

  const inactiveCount = leaveTypes.filter(
    (item) => item.status === "inactive",
  ).length;

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 sm:p-5">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
              Leave Types
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage employee leave categories and annual limits
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#15803D]"
          >
            <Plus size={18} />
            Add Leave Type
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#D1FAE5] bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Leave Types</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-800">
                  {totalItems}
                </h3>
              </div>
              <div className="rounded-xl bg-[#ECFDF5] p-3 text-[#16A34A]">
                <CalendarDays size={21} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#D1FAE5] bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Active Types</p>
                <h3 className="mt-1 text-2xl font-bold text-[#16A34A]">
                  {activeCount}
                </h3>
                <p className="mt-1 text-xs text-slate-400">Current page</p>
              </div>
              <div className="rounded-xl bg-[#ECFDF5] p-3 text-[#16A34A]">
                <CheckCircle2 size={21} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#D1FAE5] bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Inactive Types</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-700">
                  {inactiveCount}
                </h3>
                <p className="mt-1 text-xs text-slate-400">Current page</p>
              </div>
              <div className="rounded-xl bg-slate-100 p-3 text-slate-500">
                <XCircle size={21} />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#D1FAE5] bg-white p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) =>
                  updateParams({ search: e.target.value, page: 1 }, true)
                }
                placeholder="Search leave type..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#22C55E] focus:ring-2 focus:ring-[#22C55E]/10"
              />
            </div>

            <select
              value={status}
              onChange={(e) =>
                updateParams({ status: e.target.value, page: 1 })
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#22C55E]"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="all">All Status</option>
            </select>

            <button
              onClick={fetchLeaveTypes}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {actionError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <XCircle size={18} className="mt-0.5 shrink-0" />
            {actionError}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-[#D1FAE5] bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-[#D1FAE5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-800">
                Leave Type Directory
              </h2>
              <p className="text-xs text-slate-500">
                Configure paid leaves and yearly allowances
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {totalItems} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-[#F0FAF4] text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Leave Type</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold">Annual Allowance</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-14 text-center">
                      <RefreshCw
                        size={22}
                        className="mx-auto mb-2 animate-spin text-[#16A34A]"
                      />
                      <p className="text-sm text-slate-500">
                        Loading leave types...
                      </p>
                    </td>
                  </tr>
                ) : leaveTypes.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-14 text-center">
                      <CalendarDays
                        size={34}
                        className="mx-auto mb-2 text-slate-300"
                      />
                      <p className="font-semibold text-slate-600">
                        No leave types found
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Try changing your search or status filter
                      </p>
                    </td>
                  </tr>
                ) : (
                  leaveTypes.map((item) => {
                    const isActive = item.status === "active";
                    const isProcessing = processingId === item._id;

                    return (
                      <tr
                        key={item._id}
                        className="transition hover:bg-[#F8FCF9]"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#16A34A]">
                              <CalendarDays size={19} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800">
                                {item.name}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-400">
                                Leave category
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="max-w-xs px-4 py-3">
                          <p className="truncate text-slate-500">
                            {item.description || "No description"}
                          </p>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              item.isPaid
                                ? "bg-[#ECFDF5] text-[#15803D]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {item.isPaid ? (
                              <CheckCircle2 size={13} />
                            ) : (
                              <XCircle size={13} />
                            )}
                            {item.isPaid ? "Paid" : "Unpaid"}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Clock size={15} className="text-slate-400" />
                            <span className="font-semibold text-slate-700">
                              {item.annualLimit == null
                                ? "Unlimited"
                                : `${item.annualLimit} days`}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isActive ? "bg-emerald-500" : "bg-slate-400"
                              }`}
                            />
                            {isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditModal(item)}
                              title="Edit Leave Type"
                              className="rounded-lg border border-[#D1FAE5] p-2 text-[#16A34A] transition hover:bg-[#ECFDF5]"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleStatusChange(item)}
                              disabled={!!processingId}
                              title={isActive ? "Deactivate" : "Activate"}
                              className={`inline-flex min-w-[112px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                isActive
                                  ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              {isProcessing ? (
                                <RefreshCw size={14} className="animate-spin" />
                              ) : isActive ? (
                                <PowerOff size={14} />
                              ) : (
                                <Power size={14} />
                              )}
                              {isProcessing
                                ? "Updating..."
                                : isActive
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 p-3">
            <Pagination
              totalItems={totalItems}
              startIndex={startIndex}
              currentItemsCount={leaveTypes.length}
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(nextPage) => updateParams({ page: nextPage })}
              loading={loading}
            />
          </div>
        </div>
      </div>

      <LeaveTypeFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedLeaveType(null);
        }}
        leaveType={selectedLeaveType}
        onSuccess={fetchLeaveTypes}
      />
    </div>
  );
}
