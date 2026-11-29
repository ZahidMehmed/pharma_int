import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import {
  Plus,
  Search,
  RotateCcw,
  Eye,
  Pencil,
  Trash2,
  Receipt,
} from "lucide-react";
import {
  getExpenses,
  createExpense,
  getExpenseById,
  updateExpense,
  deleteExpense,
  clearCurrentExpense,
} from "../../../StoreAndHooks/slices/expenseSlice";
import { getExpendeCategoryList } from "../../../StoreAndHooks/slices/expnCategorySlice";
import ExpenseModal from "../Forms/ExpenseForm";
import ViewExpenseModal from "../viewModals/ExpneseView";
import DeleteModal from "../viewModals/DeleteModal";

export default function Expenses() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    expenses = [],
    currentExpense,
    totalPages,
    totalExpenses,
    loading,
    detailsLoading,
    actionLoading,
  } = useSelector((state) => state.expenses);
  const { expnCategories = [] } = useSelector(
    (state) => state.categoriesExense || {},
  );

  useEffect(() => {
    dispatch(getExpendeCategoryList({ limit: "all", status: "active" }));
  }, [dispatch]);

  const { settings } = useSelector((state) => state.businessSettings || {});
  const preferences = settings?.systemPreferences || {};
  const paginationLimit = Number(preferences.paginationLimit) || 10;

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const searchTerm = searchParams.get("search") || "";
  const pages = Math.max(1, Number(totalPages) || 1);

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [searchInput, setSearchInput] = useState(searchTerm);

  const settingsB = useSelector(
    (state) => state.businessSettings?.settings || {},
  );
  const business = settingsB.businessDetails || {};
  const currency = business.currency || "PKR";

  const totalCount = Number(totalExpenses) || 0;
  const activePage = Math.min(page, pages);
  const start = totalCount ? (activePage - 1) * paginationLimit + 1 : 0;
  const end = totalCount
    ? Math.min(start + expenses.length - 1, totalCount)
    : 0;

  useEffect(() => {
    setSearchInput(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    if (page > pages) {
      setSearchParams({
        ...(searchTerm && { search: searchTerm }),
        page: String(pages),
      });
    }
  }, [page, pages, searchTerm, setSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        getExpenses({
          page,
          limit: paginationLimit,
          search: searchTerm,
        }),
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [dispatch, page, searchTerm, paginationLimit]);

  const handleSearch = (value) => {
    setSearchInput(value);
    setSearchParams(value ? { search: value, page: "1" } : { page: "1" });
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pages) return;

    setSearchParams({
      ...(searchTerm && { search: searchTerm }),
      page: String(newPage),
    });
  };

  const handleReset = () => {
    setSearchInput("");
    setSearchParams({ page: "1" });
  };

  const handleEdit = async (id) => {
    setSelectedExpense(null);
    dispatch(clearCurrentExpense());

    try {
      const expense = await dispatch(getExpenseById(id)).unwrap();
      setSelectedExpense(expense);
      setIsExpenseModalOpen(true);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAdd = () => {
    setSelectedExpense(null);
    dispatch(clearCurrentExpense());
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpense = async (formData) => {
    try {
      if (selectedExpense?._id) {
        await dispatch(
          updateExpense({ id: selectedExpense._id, formData }),
        ).unwrap();
      } else {
        await dispatch(createExpense(formData)).unwrap();
      }

      setIsExpenseModalOpen(false);
      setSelectedExpense(null);

      dispatch(
        getExpenses({
          page,
          limit: paginationLimit,
          search: searchTerm,
        }),
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleView = async (id) => {
    dispatch(clearCurrentExpense());
    setIsViewModalOpen(true);

    try {
      await dispatch(getExpenseById(id)).unwrap();
    } catch (error) {
      setIsViewModalOpen(false);
      console.error(error);
    }
  };

  const handleDelete = async () => {
    if (!expenseToDelete) return;

    try {
      await dispatch(deleteExpense(expenseToDelete._id)).unwrap();

      setIsDeleteModalOpen(false);
      setExpenseToDelete(null);

      if (expenses.length === 1 && page > 1) {
        handlePageChange(page - 1);
      } else {
        dispatch(
          getExpenses({
            page,
            limit: paginationLimit,
            search: searchTerm,
          }),
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <Receipt size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Expenses
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalCount} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage your business expense records in one place
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Add Expense
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3.5 border-b border-emerald-100 bg-emerald-50/30 p-4 sm:p-5 md:flex-row md:items-center">
            <div className="flex w-full flex-wrap items-center gap-2.5 md:w-auto">
              <div className="relative w-full sm:w-80">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                />
                <input
                  value={searchInput}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search expenses..."
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500" />
              <span>{totalCount} records</span>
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
                    <th className="whitespace-nowrap px-3 py-3.5 text-center sm:px-5">
                      Date
                    </th>
                    <th className="whitespace-nowrap px-3 py-3.5 text-center sm:px-5">
                      Amount
                    </th>
                    <th className="whitespace-nowrap px-3 py-3.5 text-center sm:px-5">
                      Method
                    </th>
                    <th className="whitespace-nowrap px-3 py-3.5 text-center sm:px-5">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-100/70">
                  {expenses.length > 0 ? (
                    expenses.map((item) => (
                      <tr
                        key={item._id}
                        className="transition-colors duration-150 hover:bg-emerald-50/40"
                      >
                        <td className="whitespace-nowrap px-3 py-3.5 text-center font-medium text-slate-700 sm:px-5">
                          {item.date?.split("T")[0]}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-center font-semibold text-slate-900 sm:px-5">
                          {currency} {Number(item.amount).toLocaleString()}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-center sm:px-5">
                          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-[10px] font-semibold text-green-800 ring-1 ring-green-300">
                            {item.method || "-"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 sm:px-5">
                          <div className="flex justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleView(item._id)}
                              disabled={detailsLoading}
                              title="View"
                              className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <Eye size={14} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleEdit(item._id)}
                              disabled={detailsLoading}
                              title="Edit"
                              className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-green-700 transition-colors hover:bg-green-100 disabled:opacity-50"
                            >
                              <Pencil size={14} />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setExpenseToDelete(item);
                                setIsDeleteModalOpen(true);
                              }}
                              title="Delete"
                              className="rounded-lg border border-rose-200/80 bg-rose-50/50 p-2 text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-10 text-center text-xs text-slate-400"
                      >
                        {loading
                          ? "Loading expenses..."
                          : "No expense records found."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            totalItems={totalCount}
            startIndex={start}
            currentItemsCount={expenses.length}
            currentPage={activePage}
            totalPages={pages}
            onPageChange={handlePageChange}
            loading={loading}
          />
        </div>
      </div>

      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setSelectedExpense(null);
          dispatch(clearCurrentExpense());
        }}
        onSave={handleSaveExpense}
        expenseData={selectedExpense}
        loading={actionLoading || detailsLoading}
      />

      <ViewExpenseModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          dispatch(clearCurrentExpense());
        }}
        expense={currentExpense}
        loading={detailsLoading}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setExpenseToDelete(null);
        }}
        onConfirm={handleDelete}
        title="Delete Expense Record"
        itemName={expenseToDelete?.description || ""}
        description="Are you sure you want to delete this expense record? This action cannot be undone."
        loading={actionLoading}
      />
    </div>
  );
}
