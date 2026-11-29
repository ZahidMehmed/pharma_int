import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Building2,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import BrandFormModal from "../Forms/AdditionForm";
import ViewBrandModal from "../viewModals/AdditionView";
import DeleteModal from "../viewModals/DeleteModal";
import Pagination from "../../../components/Pagination";
import {
  registerBrand,
  updateBrand,
  deleteBrand,
  getBrandList,
} from "../../../StoreAndHooks/slices/brandSlice";

const getInitialFilters = () => {
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status") || "all";
  return {
    search: params.get("search") || "",
    status: ["all", "active", "inactive"].includes(status) ? status : "all",
    page: Math.max(1, Number(params.get("page")) || 1),
  };
};

const getIsActive = (data) =>
  data.status != null
    ? String(data.status).toLowerCase() === "active"
    : data.isActive === true;

export default function Brands() {
  const dispatch = useDispatch();
  const {
    brands = [],
    pagination = {},
    loading = false,
  } = useSelector((state) => state.brands || {});
  const { settings } = useSelector((state) => state.businessSettings || {});

  const preferences = settings?.systemPreferences || {};
  const limit = Number(preferences.paginationLimit) || 10;
  const period = preferences.defaultPeriod || "all";
  const startDate = preferences.customStartDate?.slice(0, 10);
  const endDate = preferences.customEndDate?.slice(0, 10);

  const initial = getInitialFilters();
  const [search, setSearch] = useState(initial.search);
  const [status, setStatus] = useState(initial.status);
  const [page, setPage] = useState(initial.page);
  const [debouncedSearch, setDebouncedSearch] = useState(initial.search);
  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const total = Number(pagination.total ?? 0);
  const currentLimit = Number(pagination.limit) || limit;
  const totalPages = Math.max(1, Number(pagination.totalPages) || 1);
  const activePage = Number(pagination.page ?? page);
  const startIndex = total ? (activePage - 1) * currentLimit + 1 : 0;

  const loadBrands = () =>
    dispatch(
      getBrandList({
        page,
        limit,
        search: debouncedSearch,
        status,
        period,
        ...(period === "custom" && { startDate, endDate }),
      }),
    ).unwrap();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    search.trim() ? query.set("search", search.trim()) : query.delete("search");
    query.set("status", status);
    query.set("page", String(page));

    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${query.toString()}${window.location.hash}`,
    );
  }, [search, status, page]);

  useEffect(() => {
    loadBrands();
  }, [page, debouncedSearch, status, period, startDate, endDate, limit]);

  const openModal = (type, brand = null) => {
    setActionError("");
    setSelected(brand);
    setModal(type);
  };

  const handleSave = async (data) => {
    setActionLoading(true);
    setActionError("");

    try {
      const brandData = { ...data, isActive: getIsActive(data) };

      let result;
      if (modal === "edit") {
        result = await dispatch(
          updateBrand({
            id: selected?._id ?? selected?.id,
            brandData,
          }),
        ).unwrap();
      } else {
        result = await dispatch(registerBrand(brandData)).unwrap();
      }

      setModal("");
      setSelected(null);
      await loadBrands();
      return result ?? { success: true };
    } catch (error) {
      throw error;
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;

    setActionLoading(true);
    setActionError("");

    try {
      await dispatch(deleteBrand(selected._id ?? selected.id)).unwrap();
      setModal("");
      setSelected(null);

      if (brands.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadBrands();
      }
    } catch (error) {
      setActionError(error?.message || "Unable to delete brand");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <Building2 size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Medicine Company
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {total} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Add and manage pharmaceutical companies and manufacturers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModal("add")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Add company
          </button>
        </div>

        {actionError && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 shadow-sm">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError("")}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <X size={13} />
              Dismiss
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3.5 border-b border-emerald-100 bg-emerald-50/30 p-4 sm:p-5 md:flex-row md:items-center">
            <div className="flex w-full flex-wrap items-center gap-2.5 md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search companies..."
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <button
                type="button"
                onClick={() => setPage(1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
              >
                <SlidersHorizontal size={13} />
                Filter
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatus("all");
                  setPage(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>{total} records</span>
            </div>
          </div>

          <div className="relative overflow-x-auto">
            {loading && brands.length > 0 && (
              <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
              </div>
            )}

            <table className="w-full text-left text-xs text-slate-600">
              <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                <tr>
                  <th className="w-[22%] whitespace-nowrap px-5 py-3.5">
                    Name
                  </th>
                  <th className="w-[38%] whitespace-nowrap px-5 py-3.5">
                    Description
                  </th>
                  <th className="w-[15%] whitespace-nowrap px-5 py-3.5">
                    Status
                  </th>
                  <th className="w-[25%] whitespace-nowrap px-5 py-3.5 text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-emerald-100/70">
                {brands.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      {loading ? "Loading companies..." : "No companies found."}
                    </td>
                  </tr>
                ) : (
                  brands.map((brand) => {
                    const active =
                      typeof brand.isActive === "boolean"
                        ? brand.isActive
                        : String(brand.status || "").toLowerCase() === "active";

                    return (
                      <tr
                        key={brand._id || brand.id}
                        className="transition-colors duration-150 hover:bg-emerald-50/40"
                      >
                        <td className="max-w-0 truncate whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                          {brand.name}
                        </td>

                        <td className="max-w-xs truncate whitespace-nowrap px-5 py-3.5 text-slate-500">
                          {brand.description || "-"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              active
                                ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                                : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                active ? "bg-green-600" : "bg-slate-400"
                              }`}
                            />
                            {active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-3.5 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openModal("view", brand)}
                              title="View"
                              className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100"
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openModal("edit", brand)}
                              title="Edit"
                              className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-green-700 transition-colors hover:bg-green-100"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => openModal("delete", brand)}
                              title="Delete"
                              className="rounded-lg border border-rose-200/80 bg-rose-50/50 p-2 text-rose-600 transition-colors hover:bg-rose-100"
                            >
                              <Trash2 size={14} />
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

          <Pagination
            totalItems={total}
            startIndex={startIndex}
            currentItemsCount={brands.length}
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      </div>

      <BrandFormModal
        isOpen={modal === "add" || modal === "edit"}
        onClose={() => {
          if (!actionLoading) {
            setModal("");
            setSelected(null);
            setActionError("");
          }
        }}
        onSubmit={handleSave}
        initialData={modal === "edit" ? selected : null}
        title={modal === "edit" ? "Update Company" : "Add Company"}
        description={
          modal === "edit"
            ? "Update existing Company details."
            : "Fill in the details to save a new brand."
        }
        submitText={
          actionLoading
            ? "Saving..."
            : modal === "edit"
              ? "Save Changes"
              : "Save Company"
        }
      />

      <ViewBrandModal
        addValue={modal === "view" ? selected : null}
        onClose={() => setModal("")}
        onEdit={(brand) => openModal("edit", brand)}
      />

      <DeleteModal
        isOpen={modal === "delete"}
        onClose={() => {
          setModal("");
          setSelected(null);
        }}
        onConfirm={handleDelete}
        title="Delete Brand"
        itemName={selected?.name}
        description="Are you sure you want to delete this brand?"
      />
    </div>
  );
}
