import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  Pill,
  Plus,
  FlaskConical,
  Stethoscope,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import CategoryFormModal from "../Forms/FormulaForm";
import ViewCategoryModal from "../viewModals/FormulaSaltView";
import DeleteModal from "../viewModals/DeleteModal";
import Pagination from "../../../components/Pagination";
import {
  registerCategory,
  updateCategory,
  deleteCategory,
  getCategoryList,
} from "../../../StoreAndHooks/slices/categorySlice";

const getInitialFilters = () => {
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status") || "all";
  return {
    search: params.get("search") || "",
    status: ["all", "active", "inactive"].includes(status) ? status : "all",
    page: Math.max(1, Number(params.get("page")) || 1),
  };
};

export default function Categories() {
  const dispatch = useDispatch();
  const {
    categories = [],
    pagination = {},
    loading = false,
  } = useSelector((state) => state.categories || {});
  const { settings } = useSelector((state) => state.businessSettings || {});

  const preferences = settings?.systemPreferences || {};
  const limit = Number(preferences.paginationLimit) || 10;
  const period = preferences.defaultPeriod || "all";
  const startDate = preferences.customStartDate
    ? String(preferences.customStartDate).slice(0, 10)
    : "";
  const endDate = preferences.customEndDate
    ? String(preferences.customEndDate).slice(0, 10)
    : "";

  const [initial] = useState(getInitialFilters);
  const [search, setSearch] = useState(initial.search);
  const [debouncedSearch, setDebouncedSearch] = useState(initial.search);
  const [status, setStatus] = useState(initial.status);
  const [page, setPage] = useState(initial.page);
  const [refresh, setRefresh] = useState(0);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);

  const requestParams = {
    page,
    search: debouncedSearch,
    status,
    period,
    ...(period === "custom" && { startDate, endDate }),
  };

  const total = Number(pagination.totalCategories ?? pagination.total ?? 0);
  const currentLimit = Number(pagination.limit) || limit;
  const totalPages = Math.max(
    1,
    Number(pagination.totalPages) || Math.ceil(total / currentLimit) || 1,
  );
  const activePage = Number(pagination.currentPage ?? pagination.page ?? page);
  const start = total ? (activePage - 1) * currentLimit + 1 : 0;
  const end = total ? Math.min(start + categories.length - 1, total) : 0;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set("page", page);
    params.set("status", status);
    if (debouncedSearch) params.set("search", debouncedSearch);
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${params}`,
    );
  }, [page, status, debouncedSearch]);

  useEffect(() => {
    dispatch(getCategoryList(requestParams));
  }, [
    dispatch,
    page,
    debouncedSearch,
    status,
    period,
    startDate,
    endDate,
    refresh,
  ]);

  const refreshList = () => setRefresh((prev) => prev + 1);

  const handleSave = async (data) => {
    setActionLoading(true);
    setActionError("");

    try {
      let result;
      if (modal === "add") {
        result = await dispatch(registerCategory(data)).unwrap();
      } else {
        result = await dispatch(
          updateCategory({
            id: selected._id ?? selected.id,
            categoryData: data,
          }),
        ).unwrap();
      }

      refreshList();
      return { success: true, data: result };
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : error?.message || "Unable to save category";
      setActionError(message);
      return { success: false, message };
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;

    setActionLoading(true);
    setActionError("");

    try {
      await dispatch(deleteCategory(selected._id ?? selected.id)).unwrap();
      setModal("");
      setSelected(null);

      if (categories.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        refreshList();
      }
    } catch (error) {
      setActionError(
        typeof error === "string"
          ? error
          : error?.message || "Failed to delete category",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatus("all");
    setPage(1);
  };

  const openModal = (type, category = null) => {
    setSelected(category);
    setActionError("");
    setModal(type);
  };

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <Pill size={20} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Categories & Formulas
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {total} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage medicine categories, active chemical formulas (salts),
                and therapeutic classes
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openModal("add")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Add Category / Formula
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
              <div className="relative w-full sm:w-72">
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
                  placeholder="Search name, formula salt, or class..."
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
                onClick={resetFilters}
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

          <div className="overflow-x-auto">
            <div className="relative">
              {loading && (
                <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                  <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
                </div>
              )}

              <table className="w-full text-left text-xs text-slate-600">
                <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3.5">
                      Category & ID
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5">
                      Medicine Formula (Salt)
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5">
                      Therapeutic Class
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-100/70">
                  {categories.length ? (
                    categories.map((cat) => {
                      const active =
                        typeof cat.isActive === "boolean"
                          ? cat.isActive
                          : String(cat.status || "").toLowerCase() === "active";

                      return (
                        <tr
                          key={cat._id || cat.id}
                          className="transition-colors duration-150 hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-5 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-800">
                                {cat.name}
                              </span>
                              {cat.CategoryID && (
                                <span className="mt-0.5 font-mono text-[10px] font-medium text-emerald-700">
                                  {cat.CategoryID}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5">
                            {cat.formula ? (
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50/50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                                <FlaskConical
                                  size={12}
                                  className="shrink-0 text-emerald-600"
                                />
                                {cat.formula}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5">
                            {cat.therapeuticClass ? (
                              <span className="inline-flex items-center gap-1.5 rounded-lg border border-green-200/80 bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-800">
                                <Stethoscope
                                  size={12}
                                  className="shrink-0 text-green-600"
                                />
                                {cat.therapeuticClass}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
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

                          <td className="whitespace-nowrap px-5 py-3.5">
                            <div className="flex justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openModal("view", cat)}
                                title="View Details"
                                className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100"
                              >
                                <Eye size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => openModal("edit", cat)}
                                title="Edit Category"
                                className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-green-700 transition-colors hover:bg-green-100"
                              >
                                <Pencil size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => openModal("delete", cat)}
                                title="Delete Category"
                                className="rounded-lg border border-rose-200/80 bg-rose-50/50 p-2 text-rose-600 transition-colors hover:bg-rose-100"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-10 text-center text-xs text-slate-400"
                      >
                        {loading
                          ? "Loading Categories..."
                          : "No medicine categories found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            totalItems={total}
            startIndex={start}
            currentItemsCount={end - start + 1}
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      </div>

      <CategoryFormModal
        isOpen={modal === "add" || modal === "edit"}
        onClose={() => {
          if (actionLoading) return;
          setModal("");
          setSelected(null);
          setActionError("");
        }}
        onSubmit={handleSave}
        initialData={modal === "edit" ? selected : null}
        title={modal === "edit" ? "Update category" : "Add category"}
        description="Fill in the details to save a new medicine category."
        submitText={
          actionLoading
            ? "Saving..."
            : modal === "edit"
              ? "Save Changes"
              : "Save category"
        }
      />

      <ViewCategoryModal
        addValue={modal === "view" ? selected : null}
        onClose={() => {
          setModal("");
          setSelected(null);
        }}
        onEdit={(category) => openModal("edit", category)}
      />

      <DeleteModal
        isOpen={modal === "delete"}
        onClose={() => {
          if (actionLoading) return;
          setModal("");
          setSelected(null);
        }}
        onConfirm={handleDelete}
        title="Delete Category"
        itemName={selected?.name}
        description="Are you sure you want to delete this category? Products linked to this category may need re-assigning."
      />
    </div>
  );
}
