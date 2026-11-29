import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Eye,
  X,
  Loader2,
  Clock,
  UserRound,
  FileText,
  Activity,
  Package,
  CalendarDays,
  RotateCcw,
} from "lucide-react";
import { getActivityLogs } from "../../../StoreAndHooks/slices/acitvitySlice";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";
import Pagination from "../../../components/Pagination";

const getUser = (item) =>
  item?.user || item?.performedBy || item?.createdBy || {};
const getUserName = (item) => {
  const user = getUser(item);
  return typeof user === "string"
    ? user
    : user?.name ||
        user?.fullName ||
        user?.username ||
        item?.userName ||
        "Unknown User";
};
const getUserEmail = (item) => {
  const user = getUser(item);
  return typeof user === "object" ? user?.email || "—" : "—";
};
const getAction = (item) =>
  item?.action || item?.activity || item?.event || "—";
const getModule = (item) =>
  item?.module || item?.resource || item?.entity || "—";
const getIP = (item) =>
  item?.ipAddress || item?.ip || item?.metadata?.ip || "—";
const getTime = (item) =>
  item?.createdAt || item?.timestamp || item?.date || item?.time;
const isMongoId = (value) =>
  typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
const isDateField = (key) => /date|time|createdat|updatedat/i.test(key);

const getRecord = (item) => {
  const record = item?.recordDetails;
  return record && typeof record === "object"
    ? record.name ||
        record.productName ||
        record.invoiceNumber ||
        record.brandID ||
        record.sku ||
        "—"
    : "—";
};

const formatLabel = (value) =>
  String(value)
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

function RecordValue({ value, formatDateTime }) {
  const [expanded, setExpanded] = useState(false);

  if (value === null || value === undefined || value === "") {
    return <span className="text-slate-400">—</span>;
  }

  if (typeof value === "boolean") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
          value
            ? "bg-green-100 text-green-800 ring-1 ring-green-300"
            : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
        }`}
      >
        {value ? "Yes" : "No"}
      </span>
    );
  }

  if (typeof value === "string" || typeof value === "number") {
    if (isMongoId(String(value)))
      return <span className="text-slate-400">—</span>;
    return (
      <span className="break-all text-xs font-medium text-slate-700">
        {String(value)}
      </span>
    );
  }

  if (Array.isArray(value)) {
    const items = value.filter((item) => item && typeof item === "object");
    if (!items.length) return <span className="text-slate-400">Empty</span>;

    return (
      <div className="w-full space-y-2">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
        >
          {expanded ? "Hide" : "View"} {items.length} items
        </button>
        {expanded && (
          <div className="space-y-2 rounded-xl border border-emerald-200/80 bg-white p-3">
            {items.map((item, index) => (
              <div
                key={item?._id || index}
                className="rounded-lg border border-emerald-100 bg-emerald-50/30 p-3"
              >
                <p className="mb-2 text-[10px] font-bold text-emerald-700">
                  Item {index + 1}
                </p>
                <RecordValue value={item} formatDateTime={formatDateTime} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (typeof value === "object") {
    const entries = Object.entries(value).filter(
      ([key, item]) =>
        !["_id", "__v"].includes(key) &&
        !(typeof item === "string" && isMongoId(item)),
    );
    if (!entries.length) return <span className="text-slate-400">—</span>;

    return (
      <div className="w-full space-y-2">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
        >
          {expanded ? "Hide details" : "View details"}
        </button>
        {expanded && (
          <div className="space-y-2 rounded-xl border border-emerald-200/80 bg-white p-3">
            {entries.map(([key, item]) => (
              <div
                key={key}
                className="grid grid-cols-1 gap-1 border-b border-emerald-100/80 pb-2 last:border-0 last:pb-0 sm:grid-cols-[120px_1fr]"
              >
                <span className="text-[10px] font-medium text-slate-500">
                  {formatLabel(key)}
                </span>
                {isDateField(key) && item ? (
                  <span className="text-xs font-medium text-slate-700">
                    {formatDateTime(item)}
                  </span>
                ) : (
                  <RecordValue value={item} formatDateTime={formatDateTime} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return <span className="text-xs text-slate-700">{String(value)}</span>;
}

function ActivityDetailModal({ activity, onClose, formatDateTime }) {
  if (!activity) return null;

  const recordDetails = activity.recordDetails;
  const recordFields = recordDetails
    ? Object.entries(recordDetails).filter(
        ([key, value]) =>
          !["_id", "__v"].includes(key) &&
          !(typeof value === "string" && isMongoId(value)),
      )
    : [];

  const details = [
    { label: "Action", value: getAction(activity) },
    { label: "Module", value: getModule(activity) },
    { label: "Date & Time", value: formatDateTime(getTime(activity)) },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <Activity size={16} className="text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold tracking-tight text-white">
                  Activity Details
                </h2>
                <p className="mt-0.5 truncate text-[10px] text-emerald-100">
                  Complete activity and record information
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:bg-white/20 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3.5 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 to-green-50 p-4 shadow-sm">
            <div>
              <span className="inline-flex rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-bold text-green-800 ring-1 ring-green-300">
                {getAction(activity)}
              </span>
              <h3 className="mt-2 text-sm font-bold capitalize text-slate-800">
                {getModule(activity)}
              </h3>
              <p className="mt-1 text-[11px] text-slate-600">
                {activity.description || "No description available"}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <Clock size={16} className="text-emerald-600 sm:ml-auto" />
              <p className="mt-2 text-[10px] font-semibold text-slate-700">
                {formatDateTime(getTime(activity))}
              </p>
            </div>
          </div>

          <section className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-800">
              <UserRound size={15} className="text-emerald-600" /> User
              Information
            </h3>
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-emerald-100/80 bg-emerald-50/30 p-3.5 sm:grid-cols-2">
              {[
                { label: "User Name", value: getUserName(activity) },
                { label: "Email", value: getUserEmail(activity) },
                { label: "IP Address", value: getIP(activity) },
              ].map((item) => (
                <div key={item.label} className="min-w-0">
                  <p className="text-[10px] font-medium text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-1 break-all text-xs font-semibold text-slate-800">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-800">
              <FileText size={15} className="text-emerald-600" /> Activity
              Information
            </h3>
            <div className="overflow-hidden rounded-xl border border-emerald-100">
              {details.map((detail) => (
                <div
                  key={detail.label}
                  className="grid grid-cols-1 gap-1 border-b border-emerald-100/80 bg-emerald-50/20 px-4 py-2.5 last:border-0 sm:grid-cols-[140px_1fr]"
                >
                  <span className="text-[10px] font-medium text-slate-500">
                    {detail.label}
                  </span>
                  <span className="break-all text-xs font-semibold text-slate-700 sm:text-right">
                    {detail.value}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Package size={15} className="text-emerald-600" /> Record
                Details
              </h3>
              {recordDetails && (
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-semibold text-green-800 ring-1 ring-green-300">
                  Record Found
                </span>
              )}
            </div>

            {recordFields.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-emerald-100">
                {recordFields.map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-1 gap-2 border-b border-emerald-100/80 px-4 py-3 last:border-0 sm:grid-cols-[150px_1fr]"
                  >
                    <span className="text-[10px] font-medium text-slate-500">
                      {formatLabel(key)}
                    </span>
                    <div className="min-w-0">
                      {isDateField(key) && value ? (
                        <span className="text-xs font-medium text-slate-700">
                          {formatDateTime(value)}
                        </span>
                      ) : (
                        <RecordValue
                          value={value}
                          formatDateTime={formatDateTime}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/30 px-4 py-8 text-center">
                <Package size={23} className="mx-auto text-emerald-300" />
                <p className="mt-2 text-xs font-semibold text-slate-700">
                  No record details available
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  The record may have been deleted or its details are
                  unavailable.
                </p>
              </div>
            )}
          </section>

          <div className="rounded-xl border border-emerald-100 bg-white p-3 shadow-sm">
            <div className="flex items-center gap-2 text-slate-500">
              <CalendarDays size={13} className="text-emerald-600" />
              <span className="text-[10px] font-medium">Created At</span>
            </div>
            <p className="mt-1.5 text-[11px] font-semibold text-slate-700">
              {formatDateTime(activity.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 justify-end border-t border-emerald-100 bg-white px-4 py-2.5 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ActivityLog() {
  const dispatch = useDispatch();
  const formatDate = useDateFormat();

  const formatDateTime = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (isNaN(date.getTime())) return value;
    return `${formatDate(value)} ${date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })}`;
  };

  const {
    logs = [],
    pagination = {},
    loading,
    error,
  } = useSelector((state) => state.activityLogs);
  const {
    defaultPeriod = "all",
    customStartDate = "",
    customEndDate = "",
    paginationLimit = 10,
  } = useSelector(
    (state) => state.businessSettings.settings?.systemPreferences || {},
  );

  const itemsPerPage = Math.max(
    1,
    Math.min(100, Number(paginationLimit) || 10),
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedActivity, setSelectedActivity] = useState(null);

  useEffect(() => {
    dispatch(
      getActivityLogs({
        page: currentPage,
        limit: itemsPerPage,
        search: appliedSearch,
      }),
    );
  }, [
    dispatch,
    currentPage,
    itemsPerPage,
    appliedSearch,
    defaultPeriod,
    customStartDate,
    customEndDate,
  ]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") setSelectedActivity(null);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const totalItems = Number(pagination.total ?? logs.length);
  const totalPages = Math.max(
    1,
    Number(pagination.totalPages || Math.ceil(totalItems / itemsPerPage)),
  );
  const startIndex = totalItems ? (currentPage - 1) * itemsPerPage : 0;
  const pages = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, i) => Math.max(1, Math.min(currentPage - 2, totalPages - 4)) + i,
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setAppliedSearch(searchTerm.trim());
  };

  const handleReset = () => {
    setSearchTerm("");
    setAppliedSearch("");
    setCurrentPage(1);
  };

  const handlePageChange = (page) =>
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <Activity size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Activity Log
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalItems} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Track business activities, users and record details
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2 sm:self-auto">
            <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
            <span className="text-xs font-semibold text-emerald-800">
              {totalItems} Activities
            </span>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm">
          <form
            onSubmit={handleSearch}
            className="flex flex-col justify-between gap-3.5 border-b border-emerald-100 bg-emerald-50/30 p-4 sm:p-5 md:flex-row md:items-center"
          >
            <div className="flex w-full flex-wrap items-center gap-2.5 md:w-auto">
              <div className="relative w-full sm:w-72">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                />
                <input
                  type="text"
                  placeholder="Search user, action, module, IP..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Search size={14} /> Search
              </button>

              {(searchTerm || appliedSearch) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <RotateCcw size={13} /> Reset
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>{totalItems} records</span>
            </div>
          </form>

          {error && (
            <div className="m-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 shadow-sm">
              <span>{typeof error === "string" ? error : error.message}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <div className="relative">
              {loading && (
                <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                  <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
                </div>
              )}

              <table className="w-full min-w-[850px] text-left text-xs text-slate-600">
                <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <tr>
                    {[
                      "Time",
                      "User",
                      "Action",
                      "Module",
                      "Record",
                      "IP Address",
                      "Details",
                    ].map((label) => (
                      <th
                        key={label}
                        className={`whitespace-nowrap px-5 py-3.5 ${label === "Details" ? "text-center" : ""}`}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-100/70">
                  {logs.length ? (
                    logs.map((item, index) => (
                      <tr
                        key={item._id || item.id || index}
                        className="transition-colors duration-150 hover:bg-emerald-50/40"
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-slate-500">
                          <span className="flex items-center gap-2">
                            <Clock size={13} className="text-emerald-600/80" />
                            {formatDateTime(getTime(item))}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                          {getUserName(item)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-semibold text-green-800 ring-1 ring-green-300">
                            {getAction(item)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-medium capitalize text-slate-600">
                          {getModule(item)}
                        </td>
                        <td className="max-w-[190px] truncate whitespace-nowrap px-5 py-3.5 font-medium text-slate-700">
                          {String(getRecord(item))}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-slate-500">
                          {getIP(item)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => setSelectedActivity(item)}
                            title="View activity details"
                            className="inline-flex items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100"
                          >
                            <Eye size={14} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : !loading ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-12 text-center text-xs font-medium text-slate-400"
                      >
                        No activity logs found.
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan="7" className="py-12 text-center">
                        <Loader2
                          size={22}
                          className="mx-auto animate-spin text-emerald-600"
                        />
                        <p className="mt-2 text-xs text-slate-500">
                          Loading activity logs...
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {totalItems > 0 && (
            <Pagination
              totalItems={totalItems}
              startIndex={startIndex}
              currentItemsCount={logs.length}
              currentPage={currentPage}
              totalPages={totalPages}
              pages={pages}
              onPageChange={handlePageChange}
              loading={loading}
            />
          )}
        </div>
      </div>

      {selectedActivity && (
        <ActivityDetailModal
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          formatDateTime={formatDateTime}
        />
      )}
    </div>
  );
}
