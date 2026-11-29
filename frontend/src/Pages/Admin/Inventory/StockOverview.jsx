import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Plus,
  Boxes,
  History,
  RotateCcw,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import StockAdjustmentModal from "../Forms/StockAdjustment";
import ViewStockMovementModal from "../viewModals/StockMovementViewModal";
import Pagination from "../../../components/Pagination";
import {
  getProducts,
  getAllStockHistory,
  updateStockAdjustment,
} from "../../../StoreAndHooks/slices/productSlice";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";

const getFilters = () => {
  const params = new URLSearchParams(window.location.search);
  return {
    productPage: Math.max(1, Number(params.get("productsPage")) || 1),
    movementPage: Math.max(1, Number(params.get("movementsPage")) || 1),
    search: params.get("search") || "",
    lowStock: params.get("lowStock") === "true",
  };
};

const formatCurrency = (value) =>
  Number(value || 0).toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function StockOverview() {
  const dispatch = useDispatch();
  const formatDate = useDateFormat();

  const {
    products = [],
    loading,
    actionLoading,
    error,
    stockHistory = [],
    stockHistoryPagination = {},
    stockHistoryLoading,
  } = useSelector((state) => state.product || {});

  const preferences = useSelector(
    (state) => state.businessSettings?.settings?.systemPreferences || {},
  );

  const settings = useSelector(
    (state) => state.businessSettings?.settings || {},
  );

  const business = settings.businessDetails || {};
  const currency = business.currency || "PKR";
  const limit = Number(preferences.paginationLimit) || 10;
  const defaultPeriod = preferences.defaultPeriod || "all";
  const customStartDate = preferences.customStartDate || "";
  const customEndDate = preferences.customEndDate || "";

  const [filters] = useState(getFilters);
  const [page, setPage] = useState(filters.productPage);
  const [movementPage, setMovementPage] = useState(filters.movementPage);
  const [search, setSearch] = useState(filters.search);
  const [lowStock, setLowStock] = useState(filters.lowStock);
  const [showAdjust, setShowAdjust] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState(null);

  const loadProducts = () =>
    dispatch(
      getProducts({
        page: 1,
        limit: 100,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    );

  const loadMovements = () =>
    dispatch(
      getAllStockHistory({
        page: movementPage,
        limit,
        search: search.trim(),
      }),
    );

  useEffect(() => {
    loadProducts();
  }, [dispatch, defaultPeriod, customStartDate, customEndDate]);

  useEffect(() => {
    loadMovements();
  }, [dispatch, movementPage, search, limit]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    params.set("productsPage", page);
    params.set("movementsPage", movementPage);

    search.trim()
      ? params.set("search", search.trim())
      : params.delete("search");

    lowStock ? params.set("lowStock", "true") : params.delete("lowStock");

    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${params}`,
    );
  }, [page, movementPage, search, lowStock]);

  const allStockList = products.map((product) => ({
    ...product,
    stock: Number(product.openingStock) || 0,
    minimum: Number(product.minimumStock) || 0,
  }));

  const inventoryValue = allStockList.reduce(
    (total, product) =>
      total + (Number(product.purchasePrice) || 0) * product.stock,
    0,
  );

  const filteredProducts = allStockList.filter((product) => {
    const searchValue = search.trim().toLowerCase();

    const matchesSearch =
      !searchValue ||
      product.name?.toLowerCase().includes(searchValue) ||
      product.genericName?.toLowerCase().includes(searchValue) ||
      product.batchNumber?.toLowerCase().includes(searchValue) ||
      product.sku?.toLowerCase().includes(searchValue) ||
      product.barcode?.toLowerCase().includes(searchValue);

    const matchesStock = !lowStock || product.stock <= product.minimum;

    return matchesSearch && matchesStock;
  });

  const totalProducts = filteredProducts.length;
  const productPages = Math.max(1, Math.ceil(totalProducts / limit));

  const currentProducts = filteredProducts.slice(
    (page - 1) * limit,
    page * limit,
  );

  const productStartIndex = totalProducts ? (page - 1) * limit + 1 : 0;

  const movementTotal = Number(stockHistoryPagination.totalHistory) || 0;

  const movementLimit = Number(stockHistoryPagination.limit) || limit;

  const movementPages = Math.max(
    1,
    Number(stockHistoryPagination.totalPages) ||
      Math.ceil(movementTotal / movementLimit),
  );

  const movementStartIndex = movementTotal
    ? (movementPage - 1) * movementLimit + 1
    : 0;

  useEffect(() => {
    if (page > productPages) setPage(productPages);
  }, [page, productPages]);

  useEffect(() => {
    if (movementPage > movementPages) {
      setMovementPage(movementPages);
    }
  }, [movementPage, movementPages]);

  const movements = stockHistory.map((item) => ({
    id: item._id,
    date: item.date,
    product: item.productName || "—",
    productId: item.productId,
    type: item.adjustmentType,
    change: Number(item.change) || 0,
    quantity: Number(item.quantity) || 0,
    balanceAfter: item.totoalAfter ?? "—",
    reason: item.reason || "—",
  }));

  const handleAdjustStock = async (formData) => {
    try {
      const type = String(formData.adjustmentType || "").toLowerCase();

      const adjustmentType = [
        "substraction",
        "subtraction",
        "decrease",
      ].includes(type)
        ? "decrease"
        : "increase";

      const id = formData.productId || formData.product;

      if (!id || !formData.quantity) return;

      const result = await dispatch(
        updateStockAdjustment({
          id,
          adjustmentType,
          quantity: Number(formData.quantity),
          reason: formData.reason || "",
        }),
      ).unwrap();

      await Promise.all([loadProducts(), loadMovements()]);
      setShowAdjust(false);
      return result ?? { success: true };
    } catch (error) {
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <Boxes size={20} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Stock overview
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {currency} {formatCurrency(inventoryValue)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Inventory value:{" "}
                <span className="font-semibold text-slate-800">
                  {currency} {formatCurrency(inventoryValue)}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAdjust(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Adjust stock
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
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                    setMovementPage(1);
                  }}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-emerald-50/50">
                <input
                  type="checkbox"
                  checked={lowStock}
                  onChange={(e) => {
                    setLowStock(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500/20"
                />
                Low stock only
              </label>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setLowStock(false);
                  setPage(1);
                  setMovementPage(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <RotateCcw size={13} />
                Clear filters
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>{totalProducts} products</span>
            </div>
          </div>

          <div className="relative overflow-x-auto">
            {loading && products.length > 0 && (
              <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
              </div>
            )}

            <table className="w-full text-left text-xs text-slate-600">
              <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                <tr>
                  {[
                    "Product",
                    "SKU",
                    "Current stock",
                    "Minimum",
                    "Stock value",
                    "Status",
                  ].map((heading) => (
                    <th key={heading} className="whitespace-nowrap px-5 py-3.5">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-emerald-100/70">
                {loading && products.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      Loading products...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-10 text-center text-xs font-medium text-rose-600"
                    >
                      {error}
                    </td>
                  </tr>
                ) : currentProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      No products found
                    </td>
                  </tr>
                ) : (
                  currentProducts.map((row) => {
                    const status =
                      row.stock <= 0
                        ? "Out of stock"
                        : row.stock <= row.minimum
                          ? "Low stock"
                          : "In stock";

                    return (
                      <tr
                        key={row._id}
                        className="transition-colors duration-150 hover:bg-emerald-50/40"
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                          {row.name}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-slate-600">
                          {row.sku || "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                          {row.stock}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                          {row.minimum}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-medium text-slate-700">
                          {currency}{" "}
                          {formatCurrency(
                            (Number(row.purchasePrice) || 0) * row.stock,
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              status === "In stock"
                                ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                                : status === "Low stock"
                                  ? "bg-amber-100 text-amber-800 ring-1 ring-amber-300"
                                  : "bg-rose-100 text-rose-700 ring-1 ring-rose-200"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                status === "In stock"
                                  ? "bg-green-600"
                                  : status === "Low stock"
                                    ? "bg-amber-600"
                                    : "bg-rose-600"
                              }`}
                            />
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-emerald-100 bg-white px-4 py-3">
            <Pagination
              totalItems={totalProducts}
              startIndex={productStartIndex}
              currentItemsCount={currentProducts.length}
              currentPage={page}
              totalPages={productPages}
              onPageChange={setPage}
              loading={loading}
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-emerald-100 bg-emerald-50/30 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-100/70 text-emerald-700">
                <History size={17} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Stock movements
                </h2>
                <p className="text-xs text-slate-500">
                  Complete stock adjustment history of all products
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              <span>{movementTotal} movements</span>
            </div>
          </div>

          <div className="relative overflow-x-auto">
            {stockHistoryLoading && movements.length > 0 && (
              <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
              </div>
            )}

            <table className="w-full text-left text-xs text-slate-600">
              <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                <tr>
                  {[
                    "Date",
                    "Product",
                    "Type",
                    "Change",
                    "Balance after",
                    "Reason",
                  ].map((heading) => (
                    <th key={heading} className="whitespace-nowrap px-5 py-3.5">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-emerald-100/70">
                {movements.length === 0 && stockHistoryLoading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      Loading stock history...
                    </td>
                  </tr>
                ) : movements.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      No stock history found
                    </td>
                  </tr>
                ) : (
                  movements.map((movement) => {
                    const isDecrease = movement.change < 0;

                    return (
                      <tr
                        key={movement.id}
                        onClick={() => setSelectedMovement(movement)}
                        className="cursor-pointer transition-colors duration-150 hover:bg-emerald-50/40"
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                          {formatDate(movement.date)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                          {movement.product}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span className="inline-flex items-center rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                            {movement.type}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold">
                          <span
                            className={`inline-flex items-center gap-0.5 ${
                              isDecrease ? "text-rose-600" : "text-green-700"
                            }`}
                          >
                            {isDecrease ? (
                              <ArrowDownRight size={13} />
                            ) : (
                              <ArrowUpRight size={13} />
                            )}
                            {movement.change > 0 ? "+" : ""}
                            {movement.change}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                          {movement.balanceAfter}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                          {movement.reason}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-emerald-100 bg-white px-4 py-3">
            <Pagination
              totalItems={movementTotal}
              startIndex={movementStartIndex}
              currentItemsCount={movements.length}
              currentPage={movementPage}
              totalPages={movementPages}
              onPageChange={setMovementPage}
              loading={stockHistoryLoading}
            />
          </div>
        </div>
      </div>

      <StockAdjustmentModal
        isOpen={showAdjust}
        onClose={() => setShowAdjust(false)}
        onSubmit={handleAdjustStock}
        productsList={allStockList}
        title="Adjust stock"
        description="Record a manual stock adjustment or inventory update."
        submitText={actionLoading ? "Saving..." : "Save adjustment"}
      />

      <ViewStockMovementModal
        movement={selectedMovement}
        onClose={() => setSelectedMovement(null)}
      />
    </div>
  );
}
