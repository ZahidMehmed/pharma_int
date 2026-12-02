import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Truck,
  RotateCcw,
  ReceiptPoundSterling,
} from "lucide-react";
import CustomerFormModal from "../Forms/CustomerForm";
import ViewCustomerModal from "../viewModals/ViewCustomer";
import DeleteModal from "../viewModals/DeleteModal";
import LedgerModal from "../viewModals/LedgerModal";
import { useDispatch, useSelector } from "react-redux";
import {
  registerSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierList,
} from "../../../StoreAndHooks/slices/supplierSlice";
import { getSupplierLedger } from "../../../StoreAndHooks/slices/paymentSlice";
import Pagination from "../../../components/Pagination";

export default function Suppliers() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const { settings } = useSelector((state) => state.businessSettings);
  const preferences = settings?.systemPreferences || {};
  const paginationLimit = Number(preferences.paginationLimit) || 10;
  const defaultPeriod = preferences.defaultPeriod || "all";

  const {
    suppliers = [],
    pagination = {},
    loading = false,
  } = useSelector((state) => state.suppliers || {});

  const {
    ledger = [],
    loading: ledgerLoading,
    error: ledgerError,
  } = useSelector((state) => state.payments || {});

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || "",
  );
  const [statusFilter, setStatusFilter] = useState(
    ["active", "inactive"].includes(searchParams.get("status"))
      ? searchParams.get("status")
      : "all",
  );
  const [currentPage, setCurrentPage] = useState(
    Math.max(1, Number(searchParams.get("page")) || 1),
  );
  const [actionLoading, setActionLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);
  const [supplierToEdit, setSupplierToEdit] = useState(null);
  const [supplierToDelete, setSupplierToDelete] = useState(null);
  const [selectedViewSupplier, setSelectedViewSupplier] = useState(null);
  const [selectedLedgerParty, setSelectedLedgerParty] = useState(null);

  const totalPages = Math.max(1, Number(pagination.totalPages) || 1);
  const totalRecords = Number(
    pagination.total ?? pagination.totalSuppliers ?? pagination.count ?? 0,
  );
  const activePage =
    Number(pagination.page ?? pagination.currentPage) || currentPage;
  const currentLimit = Number(pagination.limit) || paginationLimit;
  const startIndex = totalRecords ? (activePage - 1) * currentLimit + 1 : 0;
  const endIndex = totalRecords
    ? Math.min(startIndex + suppliers.length - 1, totalRecords)
    : 0;

  const fetchSuppliers = () =>
    dispatch(
      getSupplierList({
        page: currentPage,
        limit: paginationLimit,
        search: searchTerm.trim(),
        status: statusFilter,
        period: defaultPeriod,
      }),
    );

  useEffect(() => {
    const params = new URLSearchParams(searchParams);

    params.set("page", String(currentPage));
    params.set("limit", String(paginationLimit));

    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    } else {
      params.delete("search");
    }

    if (statusFilter !== "all") {
      params.set("status", statusFilter);
    } else {
      params.delete("status");
    }

    if (params.toString() !== searchParams.toString()) {
      setSearchParams(params, { replace: true });
    }
  }, [
    currentPage,
    searchTerm,
    statusFilter,
    paginationLimit,
    searchParams,
    setSearchParams,
  ]);

  useEffect(() => {
    const timer = setTimeout(fetchSuppliers, 300);
    return () => clearTimeout(timer);
  }, [currentPage, searchTerm, statusFilter, paginationLimit, defaultPeriod]);

  const handleSubmit = async (action, data) => {
    setActionLoading(true);

    try {
      const result = await dispatch(action(data)).unwrap();

      await dispatch(
        getSupplierList({
          page: currentPage,
          limit: paginationLimit,
          search: searchTerm.trim(),
          status: statusFilter,
          period: defaultPeriod,
        }),
      );

      return result ?? { success: true };
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddSupplier = (data) => handleSubmit(registerSupplier, data);

  const handleUpdateSupplier = (data) =>
    handleSubmit(updateSupplier, {
      id: supplierToEdit?._id,
      supplierData: data,
    });

  const handleConfirmDelete = async () => {
    if (!supplierToDelete?._id || actionLoading) return;

    setActionLoading(true);

    try {
      await dispatch(deleteSupplier(supplierToDelete._id)).unwrap();

      setIsDeleteModalOpen(false);
      setSupplierToDelete(null);

      if (suppliers.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        fetchSuppliers();
      }
    } catch (error) {
      console.error(error?.message || "Unable to delete supplier");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenLedger = (supplier) => {
    setSelectedLedgerParty(supplier);
    setIsLedgerOpen(true);
    dispatch(getSupplierLedger(supplier._id));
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
              <Truck size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Suppliers & Distributors
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalRecords} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage pharmaceutical companies, distributors, drug licenses,
                and ledgers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Add Distributors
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
                  placeholder="Search company, distributor, license..."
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
              {loading && suppliers.length > 0 && (
                <div className="absolute left-0 right-0 top-0 z-10 h-0.5 overflow-hidden bg-emerald-100">
                  <div className="h-full w-1/3 animate-[loading_1s_ease-in-out_infinite] bg-gradient-to-r from-green-600 to-emerald-500" />
                </div>
              )}

              <table className="w-full text-left text-xs text-slate-600">
                <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3.5">
                      Company & Branch
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5">
                      Distributor & License
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5">Phone</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Email</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-center">
                      Status
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-center">
                      Ledger
                    </th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-100/70">
                  {loading && suppliers.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-10 text-center text-xs text-slate-400"
                      >
                        Loading suppliers...
                      </td>
                    </tr>
                  ) : suppliers.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="py-10 text-center text-xs text-slate-400"
                      >
                        No suppliers found.
                      </td>
                    </tr>
                  ) : (
                    suppliers.map((sup) => {
                      const active =
                        sup.isActive ??
                        String(sup.status).toLowerCase() === "active";

                      return (
                        <tr
                          key={sup._id}
                          className="transition-colors duration-150 hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-5 py-3.5">
                            <div className="font-semibold text-slate-800">
                              {sup.company_name || sup.name || "-"}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                              {sup.branch_number && (
                                <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                                  {sup.branch_number}
                                </span>
                              )}
                              <span className="truncate">
                                {sup.name || "-"}
                              </span>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5">
                            <div className="font-semibold text-slate-800">
                              {sup.distributor_name || "-"}
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] text-emerald-700">
                              Lic: {sup.license_number || "-"}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-slate-600">
                            {sup.phone}
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                            {sup.email}
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5 text-center">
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
                            <button
                              type="button"
                              onClick={() => handleOpenLedger(sup)}
                              title="View Ledger"
                              className="inline-flex items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100"
                            >
                              <ReceiptPoundSterling size={14} />
                            </button>
                          </td>

                          <td className="whitespace-nowrap px-5 py-3.5 text-center">
                            <div className="flex justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedViewSupplier(sup)}
                                title="View"
                                className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-emerald-700 transition-colors hover:bg-emerald-100"
                              >
                                <Eye size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setSupplierToEdit(sup);
                                  setIsEditModalOpen(true);
                                }}
                                title="Edit"
                                className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-2 text-green-700 transition-colors hover:bg-green-100"
                              >
                                <Pencil size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setSupplierToDelete(sup);
                                  setIsDeleteModalOpen(true);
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

      <CustomerFormModal
        isOpen={isAddModalOpen}
        onClose={() => !actionLoading && setIsAddModalOpen(false)}
        onSubmit={handleAddSupplier}
        initialData={null}
        title="Add Distributor"
        description="Fill in the details to register a new distributor."
        submitText="Add Distributor"
        entityName="Distributor"
      />

      <CustomerFormModal
        isOpen={isEditModalOpen}
        onClose={() => {
          if (actionLoading) return;
          setIsEditModalOpen(false);
          setSupplierToEdit(null);
        }}
        onSubmit={handleUpdateSupplier}
        initialData={supplierToEdit}
        title="Update "
        description="Update existing distributors record details."
        submitText="Save Changes"
        entityName="Distributor"
      />

      <LedgerModal
        isOpen={isLedgerOpen}
        onClose={() => {
          setIsLedgerOpen(false);
          setSelectedLedgerParty(null);
        }}
        party={selectedLedgerParty}
        partyType="Distributor"
        ledger={ledger}
        loading={ledgerLoading}
        error={ledgerError}
      />

      <ViewCustomerModal
        customer={selectedViewSupplier}
        onClose={() => setSelectedViewSupplier(null)}
        onEdit={(sup) => {
          setSupplierToEdit(sup);
          setIsEditModalOpen(true);
        }}
        onViewLedger={handleOpenLedger}
        entityName="Distributor"
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          if (actionLoading) return;
          setIsDeleteModalOpen(false);
          setSupplierToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Distributor"
        itemName={supplierToDelete?.distributor_name || supplierToDelete?.name}
        description="Are you sure you want to delete this Distributor record? All associated data will be permanently removed."
      />
    </div>
  );
}
