import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Plus,
  ShieldCheck,
  Pencil,
  Power,
  RotateCcw,
} from "lucide-react";
import TeamMemberModal from "../Forms/TeamForm";
import {
  getAllTeamMembers,
  createTeamMember,
  updateTeamMember,
} from "../../../StoreAndHooks/slices/teamSlice";
import { getAllRoles } from "../../../StoreAndHooks/slices/roleSlice";
import Pagination from "../../../components/Pagination";

export default function TeamPermissions() {
  const dispatch = useDispatch();

  const {
    teamMembers,
    loading,
    actionLoading,
    error,
    currentPage,
    totalPages,
    totalMembers,
    limit,
  } = useSelector((state) => state.teamMember);

  const { roles } = useSelector((state) => state.role);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(getAllRoles());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      getAllTeamMembers({
        search,
        status,
        page,
      }),
    );
  }, [dispatch, search, status, page]);

  const handleSaveMember = async (memberData) => {
    try {
      const isEditing = Boolean(memberData._id || memberData.id);

      if (isEditing) {
        await dispatch(
          updateTeamMember({
            id: memberData._id || memberData.id,
            formData: memberData,
          }),
        ).unwrap();
      } else {
        await dispatch(createTeamMember(memberData)).unwrap();
        setPage(1);
      }

      setIsModalOpen(false);
      setSelectedMember(null);

      dispatch(
        getAllTeamMembers({
          search,
          status,
          page: isEditing ? page : 1,
        }),
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleStatus = async (member) => {
    try {
      await dispatch(
        updateTeamMember({
          id: member._id,
          formData: {
            isActive: !member.isActive,
          },
        }),
      ).unwrap();

      dispatch(
        getAllTeamMembers({
          search,
          status,
          page,
        }),
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const startItem = teamMembers.length > 0 ? (page - 1) * (limit || 10) + 1 : 0;

  const endItem = (page - 1) * (limit || 10) + teamMembers.length;

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Team &amp; permissions
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {totalMembers || 0} Total
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Control who can access your business workspace.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedMember(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600"
          >
            <Plus size={15} />
            Add team member
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3.5 border-b border-emerald-100 bg-emerald-50/30 p-4 sm:p-5 md:flex-row md:items-center">
            <div className="flex w-full flex-wrap items-center gap-2.5 md:w-auto">
              <div className="relative w-full sm:w-72">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search name, username or email..."
                  className="w-full rounded-xl border border-emerald-200/80 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15"
                />
              </div>

              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="w-full rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 sm:w-40"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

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
              <span>{totalMembers || 0} records</span>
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
                    <th className="whitespace-nowrap px-5 py-3.5">Email</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Roles</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5 text-center">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-emerald-100/70">
                  {teamMembers.length > 0 ? (
                    teamMembers.map((member) => (
                      <tr
                        key={member._id}
                        className="transition-colors duration-150 hover:bg-emerald-50/40"
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">
                          {member.name}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-slate-500">
                          {member.email}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {member.assignedRoles?.length > 0 ? (
                              member.assignedRoles.map((role) => (
                                <span
                                  key={role._id || role}
                                  className="inline-block whitespace-nowrap rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800"
                                >
                                  {role.name || "Assigned Role"}
                                </span>
                              ))
                            ) : (
                              <span className="whitespace-nowrap text-slate-400">
                                No role
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              member.isActive
                                ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                                : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                member.isActive
                                  ? "bg-green-600"
                                  : "bg-slate-400"
                              }`}
                            />
                            {member.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-center">
                          <div className="flex justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMember(member);
                                setIsModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50/50 px-3 py-1.5 text-xs font-semibold text-green-800 transition-colors hover:bg-emerald-100"
                            >
                              <Pencil size={13} />
                              Edit permissions
                            </button>
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => handleToggleStatus(member)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                member.isActive
                                  ? "border-rose-200/80 bg-rose-50/50 text-rose-600 hover:bg-rose-100"
                                  : "border-emerald-200/80 bg-emerald-50/60 text-green-700 hover:bg-emerald-100"
                              }`}
                            >
                              <Power size={13} />
                              {member.isActive ? "Deactivate" : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : !loading ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-12 text-center text-xs font-medium text-slate-400"
                      >
                        No team members found.
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-12 text-center text-xs text-slate-400"
                      >
                        Loading team members...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {loading && teamMembers.length > 0 && (
                <div className="pointer-events-none absolute inset-0 bg-white/30 transition-opacity duration-200" />
              )}
            </div>
          </div>

          <Pagination
            totalItems={totalMembers}
            startIndex={startItem - 1}
            currentItemsCount={endItem - startItem + 1}
            currentPage={currentPage}
            totalPages={totalPages}
            pages={Array.from({ length: totalPages }, (_, i) => i + 1)}
            onPageChange={setPage}
            loading={loading}
          />
        </div>
      </div>

      <TeamMemberModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedMember(null);
        }}
        onSave={handleSaveMember}
        memberData={selectedMember}
        roles={roles}
        loading={actionLoading}
        error={error}
      />
    </div>
  );
}
