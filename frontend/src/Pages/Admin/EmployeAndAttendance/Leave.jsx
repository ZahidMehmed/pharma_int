import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Plus,
  RefreshCw,
  Eye,
  Pencil,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Users,
  Filter,
} from "lucide-react";

import {
  getLeaves,
  updateLeaveStatus,
} from "../../../StoreAndHooks/slices/EmpAndAttend/leaveSlice";
import { getLeaveTypes } from "../../../StoreAndHooks/slices/EmpAndAttend/leaveTpyeSlice";
import { getEmployees } from "../../../StoreAndHooks/slices/EmpAndAttend/EmpSlice";
import Pagination from "../../../components/Pagination";
import LeaveFormModal from "../Forms/LeaveForm";
import LeaveActionModal from "../Forms/LeaceAction";
import LeaveStatusModal from "../Forms/LeaveStatus";

const formatDate = (date) => {
  if (!date) return "N/A";

  const [year, month, day] = String(date).slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

const formatSettingDate = (date) => (date ? String(date).slice(0, 10) : "");

const statusStyle = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

const LeaveManagement = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    leaves = [],
    pagination = {},
    loading = false,
    actionLoading = false,
  } = useSelector((state) => state.leave || {});

  const { leaveTypes = [] } = useSelector((state) => state.leaveType || {});

  const { employees = [] } = useSelector((state) => state.employee || {});

  const { settings } = useSelector((state) => state.businessSettings || {});

  const preferences = settings?.systemPreferences || {};
  const configuredLimit = preferences.paginationLimit;
  const limit =
    configuredLimit === "all" ? "all" : Number(configuredLimit) || 10;
  const defaultPeriod = preferences.defaultPeriod || "all";

  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "all";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const period = searchParams.get("period") || defaultPeriod;

  const startDate =
    formatSettingDate(searchParams.get("startDate")) ||
    formatSettingDate(preferences.customStartDate);
  const endDate =
    formatSettingDate(searchParams.get("endDate")) ||
    formatSettingDate(preferences.customEndDate);
  const roles = JSON.parse(localStorage.getItem("roles") || "[]");
  const role = roles[0] || null;
  const permission = role.slug;

  const [searchInput, setSearchInput] = useState(search);
  const [formOpen, setFormOpen] = useState(false);
  const [viewLeave, setViewLeave] = useState(null);
  const [editLeave, setEditLeave] = useState(null);
  const [statusLeave, setStatusLeave] = useState(null);
  const [notice, setNotice] = useState({
    type: "",
    message: "",
  });

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === "" || value === null || value === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });

      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        updateParams({
          search: searchInput.trim(),
          page: 1,
        });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  const loadLeaves = useCallback(() => {
    const params = {
      page,
      limit,
      search: search.trim(),
      period,
    };

    if (status !== "all") {
      params.status = status;
    }

    if (period === "custom") {
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
    }

    return dispatch(getLeaves(params));
  }, [dispatch, page, limit, search, status, period, startDate, endDate]);

  useEffect(() => {
    if (period === "custom" && (!startDate || !endDate)) {
      return;
    }

    loadLeaves();
  }, [loadLeaves, period, startDate, endDate]);

  useEffect(() => {
    dispatch(
      getLeaveTypes({
        limit: "all",
        status: "active",
      }),
    );

    dispatch(
      getEmployees({
        limit: "all",
        status: "active",
      }),
    );
  }, [dispatch]);

  const handleSaveSuccess = async () => {
    setFormOpen(false);
    setEditLeave(null);
    await loadLeaves();
  };

  const handleStatusUpdate = async (values) => {
    if (!statusLeave?._id || !values?.status) return;

    try {
      const result = await dispatch(
        updateLeaveStatus({
          id: statusLeave._id,
          status: values.status,
          rejectionReason: values.rejectionReason || "",
          cancellationReason: values.cancellationReason || "",
        }),
      ).unwrap();

      setStatusLeave(null);

      setNotice({
        type: "success",
        message: result.message || "Leave status updated successfully.",
      });

      await loadLeaves();
      return result;
    } catch (error) {
      setNotice({
        type: "error",
        message: error?.message || error || "Unable to update leave status.",
      });
    }
  };

  const totalLeaves = Number(pagination.totalLeaves || 0);
  const totalPages = Number(pagination.totalPages || 1);
  const currentPage = Number(pagination.currentPage || page);

  const currentLimit =
    pagination.limit === "all" || limit === "all"
      ? Math.max(totalLeaves, 1)
      : Number(pagination.limit || limit);

  const summary = useMemo(() => {
    const records = Array.isArray(leaves) ? leaves : [];

    return {
      total: totalLeaves,
      pending: records.filter((item) => item.status === "pending").length,
      approved: records.filter((item) => item.status === "approved").length,
      rejected: records.filter((item) => item.status === "rejected").length,
    };
  }, [leaves, totalLeaves]);

  useEffect(() => {
    if (!notice.message) return;

    const timer = setTimeout(() => {
      setNotice({ type: "", message: "" });
    }, 3000);

    return () => clearTimeout(timer);
  }, [notice]);

  const getStatusIcon = (value) => {
    if (value === "approved") return <CheckCircle2 size={14} />;
    if (value === "rejected") return <XCircle size={14} />;
    if (value === "cancelled") return <XCircle size={14} />;
    return <Clock size={14} />;
  };

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 sm:p-5 lg:p-6">
      <div className="mx-auto max-w-[1600px] space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800 sm:text-2xl">
              Leave Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage employee leave applications and their statuses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadLeaves}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D1FAE5] bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#ECFDF5] disabled:opacity-60"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => {
                setEditLeave(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
            >
              <Plus size={17} />
              Apply Leave
            </button>
          </div>
        </div>

        {notice.message && (
          <div
            className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
              notice.type === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-green-200 bg-green-50 text-green-700"
            }`}
          >
            {notice.type === "error" ? (
              <AlertCircle size={17} />
            ) : (
              <CheckCircle2 size={17} />
            )}
            {notice.message}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Applications"
            value={summary.total}
            icon={<CalendarDays size={20} />}
            iconClass="bg-emerald-100 text-emerald-700"
          />

          <SummaryCard
            title="Pending"
            value={summary.pending}
            icon={<Clock size={20} />}
            iconClass="bg-amber-100 text-amber-700"
          />

          <SummaryCard
            title="Approved"
            value={summary.approved}
            icon={<CheckCircle2 size={20} />}
            iconClass="bg-green-100 text-green-700"
          />

          <SummaryCard
            title="Rejected"
            value={summary.rejected}
            icon={<XCircle size={20} />}
            iconClass="bg-red-100 text-red-700"
          />
        </div>

        <div className="rounded-xl border border-[#D1FAE5] bg-white p-3 shadow-sm sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search employee..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Filter size={16} />
                Status
              </div>

              <select
                value={status}
                onChange={(e) =>
                  updateParams({
                    status: e.target.value === "all" ? "" : e.target.value,
                    page: 1,
                  })
                }
                className="min-w-[150px] rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#D1FAE5] bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-slate-800">
                Leave Applications
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {totalLeaves} application(s) found
              </p>
            </div>

            <div className="text-xs text-slate-500">
              Page {currentPage} of {totalPages}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-[#ECFDF5] text-xs uppercase tracking-wide text-[#166534]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Leave Type</th>
                  <th className="px-4 py-3 font-semibold">Start Date</th>
                  <th className="px-4 py-3 font-semibold">End Date</th>
                  <th className="px-4 py-3 font-semibold">Duration</th>
                  <th className="px-4 py-3 font-semibold">Days</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading && leaves.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center">
                      <RefreshCw
                        size={22}
                        className="mx-auto animate-spin text-green-600"
                      />
                      <p className="mt-2 text-sm text-slate-500">
                        Loading leave applications...
                      </p>
                    </td>
                  </tr>
                ) : leaves.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center">
                      <CalendarDays
                        size={30}
                        className="mx-auto text-slate-300"
                      />
                      <p className="mt-2 font-medium text-slate-600">
                        No leave records found
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Try changing your search or status filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  leaves.map((item) => (
                    <tr
                      key={item._id}
                      className="transition hover:bg-[#F8FCF9]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.employee?.profileImage ? (
                            <img
                              src={item.employee.profileImage}
                              alt={item.employee?.name || "Employee"}
                              className="h-9 w-9 rounded-full border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ECFDF5] text-green-700">
                              <Users size={17} />
                            </div>
                          )}

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {item.employee?.name || "N/A"}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.employee?.employeeId || "N/A"}
                              {item.employee?.designation
                                ? ` • ${item.employee.designation}`
                                : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-slate-700">
                          {item.leaveType?.name || "N/A"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item.leaveType?.isPaid
                            ? "Paid Leave"
                            : "Unpaid Leave"}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-sm text-slate-600">
                        {formatDate(item.startDate)}
                      </td>

                      <td className="px-4 py-3 text-sm text-slate-600">
                        {formatDate(item.endDate)}
                      </td>

                      <td className="px-4 py-3 text-sm capitalize text-slate-600">
                        {(
                          item.startDuration ||
                          item.duration ||
                          "full-day"
                        ).replaceAll("-", " ")}
                        {item.startDate !== item.endDate &&
                          item.endDuration &&
                          item.endDuration !== item.startDuration &&
                          ` → ${item.endDuration.replaceAll("-", " ")}`}
                      </td>

                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                        {item.totalLeaveDays ?? 0}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${
                            statusStyle[item.status] ||
                            "border-slate-200 bg-slate-50 text-slate-600"
                          }`}
                        >
                          {getStatusIcon(item.status)}
                          {item.status || "pending"}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <ActionButton
                            title="View leave"
                            onClick={() => setViewLeave(item)}
                          >
                            <Eye size={16} />
                          </ActionButton>

                          {item.status === "pending" && (
                            <ActionButton
                              title="Edit leave"
                              onClick={() => {
                                setEditLeave(item);
                                setFormOpen(true);
                              }}
                            >
                              <Pencil size={15} />
                            </ActionButton>
                          )}

                          {["super-admin", "owner"].includes(permission) && (
                            <ActionButton
                              title="Manage status"
                              onClick={() => setStatusLeave(item)}
                            >
                              <Filter size={15} />
                            </ActionButton>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalLeaves > 0 && (
            <div className="border-t border-slate-100 px-3 py-3 sm:px-4">
              <Pagination
                totalItems={totalLeaves}
                startIndex={
                  limit === "all" ? 0 : (currentPage - 1) * currentLimit
                }
                currentItemsCount={leaves.length}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(nextPage) => updateParams({ page: nextPage })}
                loading={loading}
              />
            </div>
          )}
        </div>
      </div>

      <LeaveFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditLeave(null);
        }}
        leave={editLeave}
        employees={employees}
        leaveTypes={leaveTypes}
        onSuccess={handleSaveSuccess}
      />

      <LeaveActionModal
        isOpen={Boolean(viewLeave)}
        onClose={() => setViewLeave(null)}
        leave={viewLeave}
      />

      <LeaveStatusModal
        isOpen={Boolean(statusLeave)}
        leave={statusLeave}
        loading={actionLoading}
        onClose={() => setStatusLeave(null)}
        onSubmit={handleStatusUpdate}
      />
    </div>
  );
};

const SummaryCard = ({ title, value, icon, iconClass }) => (
  <div className="flex items-center justify-between rounded-xl border border-[#D1FAE5] bg-white p-4 shadow-sm">
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-bold text-slate-800">{value}</p>
    </div>
    <div className={`rounded-xl p-3 ${iconClass}`}>{icon}</div>
  </div>
);

const ActionButton = ({ children, title, onClick }) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700"
  >
    {children}
  </button>
);

export default LeaveManagement;
