import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  RotateCcw,
  Eye,
  Pencil,
  Trash2,
  Pill,
  SlidersHorizontal,
  X,
} from "lucide-react";
import CategoryFormModal from "../Forms/AdditionForm";
import ViewCategoryModal from "../viewModals/AdditionView";
import DeleteModal from "../viewModals/DeleteModal";
import Pagination from "../../../components/Pagination";
import {
  registerCategory,
  updateCategory,
  deleteCategory,
  getExpendeCategoryList,
} from "../../../StoreAndHooks/slices/expnCategorySlice";

export default function Categories() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    categories = [],
    pagination = {},
    loading = false,
  } = useSelector((state) => state.categoriesExense || {});

  const { settings } = useSelector((state) => state.businessSettings || {});
  const paginationLimit =
    Number(settings?.systemPreferences?.paginationLimit) || 10;

  const initialStatus = searchParams.get("status") || "all";
  const initialPage = Math.max(1, Number(searchParams.get("page")) || 1);
  const initialSearch = searchParams.get("search") || "";

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState(
    ["all", "active", "inactive"].includes(initialStatus)
      ? initialStatus
      : "all",
  );
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState(null);
  const [selectedViewCategory, setSelectedViewCategory] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const totalRecords = Number(
    pagination.totalCategories ?? pagination.total ?? 0,
  );
  const currentLimit = Number(pagination.limit) || paginationLimit;
  const totalPages = Math.max(
    1,
    Number(pagination.totalPages) ||
      Math.ceil(totalRecords / currentLimit) ||
      1,
  );
  const activePage = Number(pagination.currentPage ?? currentPage);
  const startIndex =
    totalRecords === 0 ? 0 : (activePage - 1) * currentLimit + 1;
  const endIndex =
    totalRecords === 0
      ? 0
      : Math.min(startIndex + categories.length - 1, totalRecords);

  useEffect(() => {
    const params = {};
    if (searchTerm.trim()) params.search = searchTerm.trim();
    params.status = statusFilter;
    params.page = String(currentPage);
    setSearchParams(params, { replace: true });
  }, [searchTerm, statusFilter, currentPage, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        getExpendeCategoryList({
          page: currentPage,
          limit: paginationLimit,
          search: searchTerm.trim(),
          status: statusFilter,
        }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, currentPage, searchTerm, statusFilter, paginationLimit]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const refreshCategory = async () => {
    return dispatch(
      getExpendeCategoryList({
        page: currentPage,
        limit: paginationLimit,
        search: searchTerm.trim(),
        status: statusFilter,
      }),
    ).unwrap();
  };

  const handleAddCategory = async (formData) => {
    setActionError("");
    setActionLoading(true);

    try {
      const result = await dispatch(registerCategory(formData)).unwrap();
      setIsAddModalOpen(false);
      await refreshCategory();
      return result ?? { success: true };
    } catch (error) {
      setActionError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to register category",
      );
      throw error;
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateCategory = async (formData) => {
    const categoryId = categoryToEdit?._id ?? categoryToEdit?.id;

    if (!categoryId) {
      setActionError("Category ID is missing");
      throw new Error("Category ID is missing");
    }

    setActionError("");
    setActionLoading(true);

    try {
      const result = await dispatch(
        updateCategory({
          id: categoryId,
          categoryData: formData,
        }),
      ).unwrap();

      setIsEditModalOpen(false);
      setCategoryToEdit(null);
      await refreshCategory();
      return result ?? { success: true };
    } catch (error) {
      setActionError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to update category",
      );
      throw error;
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenEdit = (category) => {
    setCategoryToEdit(category);
    setIsEditModalOpen(true);
  };

  const handleOpenDelete = (category) => {
    setCategoryToDelete(category);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    const categoryId = categoryToDelete._id ?? categoryToDelete.id;
    setActionLoading(true);
    setActionError("");

    try {
      await dispatch(deleteCategory(categoryId)).unwrap();
      setIsDeleteModalOpen(false);
      setCategoryToDelete(null);

      if (categories.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        await refreshCategory();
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

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setCurrentPage(1);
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
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Categories
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalRecords} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage medicine categories, active salts, and therapeutic
                classes
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActionError("");
              setIsAddModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Add category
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
                  type="text"
                  placeholder="Search categories or formula..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
              >
                <SlidersHorizontal size={13} />
                Filter
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>{totalRecords} records</span>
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
                    <th className="whitespace-nowrap px-5 py-3.5">Name</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Formula</th>
                    <th className="whitespace-nowrap px-5 py-3.5">
                      Therapeutic Class
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5">
                      Description
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-100/70">
                  {categories.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="py-10 text-center text-xs text-slate-400"
                      >
                        {loading
                          ? "Loading Categories..."
                          : "No categories found."}
                      </td>
                    </tr>
                  ) : (
                    categories.map((cat) => {
                      const isActive =
                        typeof cat.isActive === "boolean"
                          ? cat.isActive
                          : String(cat.status || "").toLowerCase() === "active";

                      return (
                        <tr
                          key={cat._id || cat.id}
                          className="transition-colors duration-150 hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                            {cat.name}
                          </td>

                          <td className="max-w-[200px] truncate whitespace-nowrap px-5 py-3.5 font-medium text-emerald-800">
                            {cat.formula || "-"}
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5">
                            {cat.therapeuticClass ? (
                              <span className="inline-block rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-0.5 text-[10px] font-semibold text-green-800">
                                {cat.therapeuticClass}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>

                          <td className="max-w-xs truncate whitespace-nowrap px-5 py-3.5 text-slate-500">
                            {cat.description || "-"}
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                isActive
                                  ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                                  : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isActive ? "bg-green-600" : "bg-slate-400"
                                }`}
                              />
                              {isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedViewCategory(cat)}
                                title="View Details"
                                className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100"
                              >
                                <Eye size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEdit(cat)}
                                title="Edit Category"
                                className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-green-700 transition-colors hover:bg-green-100"
                              >
                                <Pencil size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenDelete(cat)}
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
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            totalItems={totalRecords}
            startIndex={startIndex}
            currentItemsCount={endIndex - startIndex + 1}
            currentPage={activePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            loading={loading}
          />
        </div>
      </div>

      <CategoryFormModal
        isOpen={isAddModalOpen}
        onClose={() => {
          if (actionLoading) return;
          setIsAddModalOpen(false);
          setActionError("");
        }}
        onSubmit={handleAddCategory}
        initialData={null}
        title="Add category"
        description="Fill in the details to save a new category."
        submitText="Save category"
      />

      <CategoryFormModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setCategoryToEdit(null);
          setActionError("");
        }}
        onSubmit={handleUpdateCategory}
        initialData={categoryToEdit}
        title="Update category"
        description="Update existing category details."
        submitText="Save Changes"
      />

      <ViewCategoryModal
        addValue={selectedViewCategory}
        onClose={() => setSelectedViewCategory(null)}
        onEdit={handleOpenEdit}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setCategoryToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        itemName={categoryToDelete?.name}
        description="Are you sure you want to delete this category? Products linked to this category may need re-assigning."
        loading={actionLoading}
      />
    </div>
  );
}
