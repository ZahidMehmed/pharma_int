import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Pill,
  RotateCcw,
} from "lucide-react";
import { getCategoryList } from "../../../StoreAndHooks/slices/categorySlice";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../../StoreAndHooks/slices/productSlice";
import ProductFormModal from "../Forms/ProductForm";
import ViewProductModal from "../viewModals/ProductView";
import DeleteModal from "../viewModals/DeleteModal";
import Pagination from "../../../components/Pagination";

const DOSAGE_FORMS = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Suspension",
  "Ointment",
  "Cream",
  "Gel",
  "Injection",
  "Drops",
  "Inhaler",
  "Spray",
  "Powder",
  "Sachet",
  "Suppository",
  "Lotion",
  "Patch",
];

const getInitialFilters = () => {
  const params = new URLSearchParams(window.location.search);

  return {
    search: params.get("search") || "",
    status: params.get("isActive") || "true",
    category: params.get("category") || "",
    dosageForm: params.get("dosageForm") || "",
    lowStock: params.get("stockFilter") === "low-stock",
    page: Math.max(1, Number(params.get("page")) || 1),
  };
};

const isValidDate = (value) => {
  if (!value || !String(value).trim()) return false;
  return !Number.isNaN(new Date(value).getTime());
};

const getExpiryBadge = (expiryDate) => {
  if (!expiryDate) return null;
  const expiry = new Date(expiryDate);
  if (Number.isNaN(expiry.getTime())) return null;

  const now = new Date();
  const daysLeft = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
  const label = expiry.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (daysLeft < 0) {
    return {
      label,
      className: "bg-rose-100 text-rose-700 ring-1 ring-rose-300",
    };
  }
  if (daysLeft <= 60) {
    return {
      label,
      className: "bg-amber-100 text-amber-800 ring-1 ring-amber-300",
    };
  }
  return {
    label,
    className: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  };
};

export default function Products() {
  const dispatch = useDispatch();

  const {
    products = [],
    loading,
    currentPage = 1,
    currentLimit = 10,
    totalPages = 1,
    totalProducts = 0,
  } = useSelector((state) => state.product);

  const { categories = [] } = useSelector((state) => state.categories || {});
  const { settings } = useSelector((state) => state.businessSettings || {});

  const preferences = settings?.systemPreferences || {};
  const defaultPeriod = preferences.defaultPeriod || "all";
  const customStartDate = preferences.customStartDate;
  const customEndDate = preferences.customEndDate;

  const [initial] = useState(getInitialFilters);
  const [search, setSearch] = useState(initial.search);
  const [debouncedSearch, setDebouncedSearch] = useState(initial.search);
  const [status, setStatus] = useState(initial.status);
  const [category, setCategory] = useState(initial.category);
  const [dosageForm, setDosageForm] = useState(initial.dosageForm);
  const [lowStock, setLowStock] = useState(initial.lowStock);
  const [page, setPage] = useState(initial.page);
  const [refresh, setRefresh] = useState(0);

  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [viewProduct, setViewProduct] = useState(null);
  const [deleteProductItem, setDeleteProductItem] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    dispatch(getCategoryList({}));
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const filters = {
      page,
      sortBy: "createdAt",
      sortOrder: "desc",
    };

    if (defaultPeriod === "custom") {
      const validDates =
        isValidDate(customStartDate) &&
        isValidDate(customEndDate) &&
        new Date(customStartDate) <= new Date(customEndDate);

      if (validDates) {
        filters.period = "custom";
        filters.startDate = customStartDate;
        filters.endDate = customEndDate;
      } else {
        filters.period = "all";
      }
    }

    if (debouncedSearch) filters.search = debouncedSearch;
    if (status !== "all") filters.isActive = status === "true";
    if (category) filters.category = category;
    if (dosageForm) filters.dosageForm = dosageForm;
    if (lowStock) filters.stockFilter = "low-stock";

    const params = new URLSearchParams({
      page: String(page),
      isActive: status,
    });

    if (debouncedSearch) params.set("search", debouncedSearch);
    if (category) params.set("category", category);
    if (dosageForm) params.set("dosageForm", dosageForm);
    if (lowStock) params.set("stockFilter", "low-stock");

    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${params.toString()}`,
    );

    dispatch(getProducts(filters));
  }, [
    dispatch,
    page,
    defaultPeriod,
    customStartDate,
    customEndDate,
    debouncedSearch,
    status,
    category,
    dosageForm,
    lowStock,
    refresh,
  ]);

  const refreshList = () => setRefresh((prev) => prev + 1);

  const handleAdd = async (data) => {
    await dispatch(createProduct(data)).unwrap();
    setPage(1);
    refreshList();
  };

  const openEdit = (product) => {
    setEditProduct(product);
    setEditOpen(true);
    setViewProduct(null);
  };

  const handleUpdate = async (data) => {
    if (!editProduct?._id) {
      throw new Error("Product information not found.");
    }

    await dispatch(
      updateProduct({
        id: editProduct._id,
        formData: data,
      }),
    ).unwrap();

    refreshList();
  };

  const handleDelete = async () => {
    if (!deleteProductItem) return;

    try {
      setDeleteError("");

      await dispatch(deleteProduct(deleteProductItem._id)).unwrap();

      setDeleteProductItem(null);

      if (products.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        refreshList();
      }
    } catch (error) {
      setDeleteError(
        typeof error === "string"
          ? error
          : error?.message || "Unable to delete product.",
      );
    }
  };

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const handleReset = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("true");
    setCategory("");
    setDosageForm("");
    setLowStock(false);
    setPage(1);
  };

  const startIndex = totalProducts ? (currentPage - 1) * currentLimit + 1 : 0;
  const endIndex = Math.min(currentPage * currentLimit, totalProducts);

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
                  Medicines & Products
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalProducts} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage medicines, dosage forms, batches, expiry dates, and stock
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Add Medicine
          </button>
        </div>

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
                  placeholder="Search medicine, formula, SKU, batch..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <select
                value={dosageForm}
                onChange={(e) => changeFilter(setDosageForm, e.target.value)}
                className="rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
              >
                <option value="">All Dosage Forms</option>
                {DOSAGE_FORMS.map((form) => (
                  <option key={form} value={form}>
                    {form}
                  </option>
                ))}
              </select>

              <select
                value={category}
                onChange={(e) => changeFilter(setCategory, e.target.value)}
                className="rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
              >
                <option value="">All Categories</option>
                {categories.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={(e) => changeFilter(setStatus, e.target.value)}
                className="rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
              >
                <option value="all">All statuses</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-emerald-50/50">
                <input
                  type="checkbox"
                  checked={lowStock}
                  onChange={(e) => changeFilter(setLowStock, e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-emerald-300 text-green-600 focus:ring-emerald-500"
                />
                Low stock
              </label>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>{totalProducts} records</span>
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
                    <th className="whitespace-nowrap px-4 py-3.5">Medicine</th>
                    <th className="whitespace-nowrap px-4 py-3.5">
                      Form & Pack
                    </th>

                    <th className="whitespace-nowrap px-4 py-3.5">
                      Price (PKR)
                    </th>
                    <th className="whitespace-nowrap px-4 py-3.5">Stock</th>
                    <th className="whitespace-nowrap px-4 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-4 py-3.5 text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-100/70">
                  {products.length ? (
                    products.map((prod) => {
                      const expiryInfo = getExpiryBadge(prod.expiryDate);
                      const isLow =
                        Number(prod.openingStock) <= Number(prod.minimumStock);
                      const unitsPerStrip = Number(prod.unitsPerStrip) || 0;
                      const stripsCount =
                        unitsPerStrip > 0
                          ? Math.floor(
                              Number(prod.openingStock || 0) / unitsPerStrip,
                            )
                          : 0;

                      return (
                        <tr
                          key={prod._id}
                          className="transition-colors duration-150 hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex items-center gap-3">
                              {prod.image ? (
                                <img
                                  src={prod.image}
                                  alt={prod.name}
                                  className="h-9 w-9 shrink-0 rounded-lg border border-emerald-200/80 object-cover"
                                />
                              ) : (
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50 text-emerald-600">
                                  <Pill size={15} />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-slate-800">
                                    {prod.name}
                                  </span>
                                  {prod.strength && (
                                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                                      {prod.strength}
                                    </span>
                                  )}
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                                  <span className="max-w-[180px] truncate">
                                    {prod.genericName || "No formula"}
                                  </span>
                                  <span className="text-slate-300">•</span>
                                  <span className="font-mono text-[10px] text-slate-500">
                                    {prod.sku || "-"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex flex-col gap-1">
                              <span className="inline-flex w-fit items-center rounded-md border border-emerald-200/80 bg-emerald-50/70 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                {prod.dosageForm || "Tablet"}
                              </span>
                              {unitsPerStrip > 0 ? (
                                <span className="text-[10px] text-slate-500">
                                  {unitsPerStrip} units / strip
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400">
                                  Single unit pack
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800">
                                {Number(prod.salePrice || 0).toFixed(2)}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                Cost:{" "}
                                {Number(prod.purchasePrice || 0).toFixed(2)}
                              </span>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex flex-col gap-1">
                              <span
                                className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  isLow
                                    ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300"
                                    : "bg-green-100 text-green-800 ring-1 ring-green-300"
                                }`}
                              >
                                {prod.openingStock ?? 0} units
                              </span>
                              {unitsPerStrip > 0 && (
                                <span className="text-[10px] text-slate-500">
                                  ~{stripsCount} strips (Min:{" "}
                                  {prod.minimumStock ?? 0})
                                </span>
                              )}
                              {unitsPerStrip === 0 && (
                                <span className="text-[10px] text-slate-400">
                                  Min alert: {prod.minimumStock ?? 0}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                prod.isActive
                                  ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                                  : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  prod.isActive
                                    ? "bg-green-600"
                                    : "bg-slate-400"
                                }`}
                              />
                              {prod.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewProduct(prod)}
                                title="View"
                                className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100"
                              >
                                <Eye size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => openEdit(prod)}
                                title="Edit"
                                className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-green-700 transition-colors hover:bg-green-100"
                              >
                                <Pencil size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteError("");
                                  setDeleteProductItem(prod);
                                }}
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
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-10 text-center text-xs text-slate-400"
                      >
                        {loading
                          ? "Loading medicines..."
                          : "No medicines found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            totalItems={totalProducts}
            startIndex={startIndex}
            currentItemsCount={endIndex - startIndex + 1}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      </div>

      <ProductFormModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={handleAdd}
        initialData={null}
        title="Add Medicine"
        description="Fill in the details to register a new medicine."
        submitText="Save medicine"
      />

      <ProductFormModal
        isOpen={editOpen}
        onClose={() => {
          setEditOpen(false);
          setEditProduct(null);
        }}
        onSubmit={handleUpdate}
        initialData={editProduct}
        title="Update Medicine"
        description="Update existing medicine record details."
        submitText="Save Changes"
      />

      <ViewProductModal
        product={viewProduct}
        onClose={() => setViewProduct(null)}
        onEdit={openEdit}
      />

      <DeleteModal
        isOpen={Boolean(deleteProductItem)}
        onClose={() => {
          setDeleteProductItem(null);
          setDeleteError("");
        }}
        onConfirm={handleDelete}
        title="Delete Medicine"
        itemName={deleteProductItem?.name}
        description={
          deleteError ||
          "Are you sure you want to delete this medicine? All associated inventory records will be permanently removed."
        }
      />
    </div>
  );
}
