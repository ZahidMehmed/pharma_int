import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  ShieldCheck,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  Save,
  RotateCcw,
  KeyRound,
  Layers,
  CheckSquare,
  Square,
} from "lucide-react";
import {
  getAllRoles,
  createRole,
  updateRole,
  deleteRole,
} from "../../../StoreAndHooks/slices/roleSlice";
import { MODULES } from "./Module";

const ACTIONS = ["view", "add", "edit", "delete", "status"];

export const ALL_PERMISSIONS = MODULES.flatMap((module) =>
  module.actions.map((action) => `${module.name}.${action}`),
);

const createEmptyPermissions = () =>
  Object.fromEntries(ALL_PERMISSIONS.map((permission) => [permission, false]));

export default function RolesPermissions() {
  const dispatch = useDispatch();

  const {
    roles = [],
    loading,
    actionLoading,
    error,
  } = useSelector((state) => state.role);

  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);
  const [expandedRole, setExpandedRole] = useState(null);
  const [permissionsState, setPermissionsState] = useState(
    createEmptyPermissions(),
  );

  useEffect(() => {
    dispatch(getAllRoles());
  }, [dispatch]);

  const generateSlug = (value) =>
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const handleSelectRole = (role) => {
    if (expandedRole === role._id) {
      setExpandedRole(null);
      return;
    }

    setSelectedRole(role);
    setExpandedRole(role._id);
    setRoleName(role.name || "");
    setDescription(role.description || "");

    const newPermissions = createEmptyPermissions();

    (role.permissions || []).forEach((permission) => {
      if (ALL_PERMISSIONS.includes(permission)) {
        newPermissions[permission] = true;
      }
    });

    setPermissionsState(newPermissions);
  };

  const handleNewRole = () => {
    setSelectedRole(null);
    setExpandedRole(null);
    setRoleName("");
    setDescription("");
    setPermissionsState(createEmptyPermissions());
  };

  const handlePermissionToggle = (permission) => {
    setPermissionsState((prev) => ({
      ...prev,
      [permission]: !prev[permission],
    }));
  };

  const handleSelectAll = (checked) => {
    setPermissionsState(
      Object.fromEntries(
        ALL_PERMISSIONS.map((permission) => [permission, checked]),
      ),
    );
  };

  const handleModuleSelectAll = (module, checked) => {
    setPermissionsState((prev) => {
      const updated = { ...prev };

      module.actions.forEach((action) => {
        updated[`${module.name}.${action}`] = checked;
      });

      return updated;
    });
  };

  const handleActionSelectAll = (action, checked) => {
    setPermissionsState((prev) => {
      const updated = { ...prev };

      MODULES.forEach((module) => {
        if (module.actions.includes(action)) {
          updated[`${module.name}.${action}`] = checked;
        }
      });

      return updated;
    });
  };

  const isModuleSelected = (module) =>
    module.actions.every(
      (action) => permissionsState[`${module.name}.${action}`],
    );

  const isActionSelected = (action) => {
    const availableModules = MODULES.filter((module) =>
      module.actions.includes(action),
    );

    return (
      availableModules.length > 0 &&
      availableModules.every(
        (module) => permissionsState[`${module.name}.${action}`],
      )
    );
  };

  const activePermissionCount = ALL_PERMISSIONS.filter(
    (permission) => permissionsState[permission],
  ).length;

  const allSelected = activePermissionCount === ALL_PERMISSIONS.length;

  const handleSaveRole = async (e) => {
    e.preventDefault();

    if (!roleName.trim()) return;

    const permissions = ALL_PERMISSIONS.filter(
      (permission) => permissionsState[permission],
    );

    const formData = {
      name: roleName.trim(),
      slug: generateSlug(roleName),
      description: description.trim(),
      permissions,
    };

    try {
      if (selectedRole?._id) {
        await dispatch(
          updateRole({
            id: selectedRole._id,
            formData,
          }),
        ).unwrap();
      } else {
        await dispatch(createRole(formData)).unwrap();
      }

      await dispatch(getAllRoles()).unwrap();
      handleNewRole();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRole = async (role) => {
    if (!window.confirm(`Are you sure you want to delete ${role.name}?`)) {
      return;
    }

    try {
      await dispatch(deleteRole(role._id)).unwrap();

      if (selectedRole?._id === role._id) {
        handleNewRole();
      }

      await dispatch(getAllRoles()).unwrap();
    } catch (err) {
      console.error(err);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 px-3.5 py-2.5 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  const checkboxClass =
    "h-4 w-4 cursor-pointer rounded border-emerald-300 accent-emerald-600 focus:ring-emerald-500";

  return (
    <div className="min-h-screen bg-[#F4FBF7] p-3 font-sans text-slate-800 sm:p-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-700 via-emerald-600 to-green-500 text-white shadow-sm shadow-emerald-600/20">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Roles &amp; Permissions
                </h1>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {roles.length} Roles
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage team access and module permissions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNewRole}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus size={15} />
            New Role
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 shadow-sm">
            {typeof error === "string"
              ? error
              : error.message || "Something went wrong"}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm lg:col-span-4">
            <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/40 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2">
                <KeyRound size={15} className="text-emerald-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Existing Roles
                </h2>
              </div>
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                {roles.length}
              </span>
            </div>

            <div className="p-4 sm:p-5">
              {loading ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  Loading roles...
                </p>
              ) : roles.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  No roles found.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {roles.map((role) => {
                    const isExpanded = expandedRole === role._id;
                    const isSelected = selectedRole?._id === role._id;

                    return (
                      <div
                        key={role._id}
                        className={`rounded-xl border p-3 transition ${
                          isSelected
                            ? "border-emerald-400 bg-emerald-50/50 shadow-sm"
                            : "border-emerald-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/20"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleSelectRole(role)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            {isExpanded ? (
                              <ChevronDown
                                size={14}
                                className="shrink-0 text-emerald-600"
                              />
                            ) : (
                              <ChevronRight
                                size={14}
                                className="shrink-0 text-slate-400"
                              />
                            )}
                            <span className="truncate text-xs font-bold text-slate-800 hover:text-emerald-700">
                              {role.name}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteRole(role)}
                            disabled={actionLoading}
                            title="Delete role"
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200/80 bg-rose-50/60 px-2 py-1 text-[10px] font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                          >
                            <Trash2 size={12} />
                            Delete
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="mt-2.5 space-y-1.5 border-t border-emerald-100/80 pt-2 pl-6">
                            <p className="font-mono text-[10px] font-semibold text-emerald-700">
                              {role.slug}
                            </p>
                            <p className="break-words text-[11px] leading-relaxed text-slate-600">
                              {role.description || "No description"}
                            </p>
                            <p className="text-[10px] font-medium text-slate-400">
                              {role.permissions?.length || 0} permissions
                              assigned
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 bg-emerald-50/40 px-4 py-3.5 sm:px-5">
              <div>
                <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                  {selectedRole ? "Update Role" : "Create New Role"}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Assign module permissions to this role
                </p>
              </div>
              <span className="rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-700 shadow-sm">
                {activePermissionCount} / {ALL_PERMISSIONS.length} Selected
              </span>
            </div>

            <form onSubmit={handleSaveRole} className="space-y-5 p-4 sm:p-5">
              <div className="space-y-3.5 rounded-xl border border-emerald-100 bg-emerald-50/20 p-3.5 sm:p-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Role Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    placeholder="e.g. Sales Manager"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Slug
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={generateSlug(roleName)}
                    className="w-full rounded-xl border border-emerald-100 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-500 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Description
                  </label>
                  <textarea
                    rows="2"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe this role..."
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-emerald-200/80">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 bg-emerald-50/40 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Layers size={14} className="text-emerald-600" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Module Permissions
                    </span>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-emerald-700 transition hover:bg-emerald-50">
                    {allSelected ? (
                      <CheckSquare size={14} />
                    ) : (
                      <Square size={14} />
                    )}
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="sr-only"
                    />
                    {allSelected ? "Deselect All" : "Select All"}
                  </label>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-600">
                    <thead className="border-b border-emerald-100 bg-emerald-50/60 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      <tr>
                        <th className="min-w-[150px] whitespace-nowrap px-4 py-3">
                          Module
                        </th>

                        {ACTIONS.map((action) => {
                          const available = MODULES.some((module) =>
                            module.actions.includes(action),
                          );

                          if (!available) return null;

                          return (
                            <th
                              key={action}
                              className="whitespace-nowrap px-3 py-3 text-center"
                            >
                              <div className="flex flex-col items-center gap-1.5">
                                <span>{action}</span>
                                <input
                                  type="checkbox"
                                  checked={isActionSelected(action)}
                                  onChange={(e) =>
                                    handleActionSelectAll(
                                      action,
                                      e.target.checked,
                                    )
                                  }
                                  className={checkboxClass}
                                  title={`Select all ${action} permissions`}
                                />
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-emerald-100/70">
                      {MODULES.map((module) => (
                        <tr
                          key={module.name}
                          className="transition-colors hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={isModuleSelected(module)}
                                onChange={(e) =>
                                  handleModuleSelectAll(
                                    module,
                                    e.target.checked,
                                  )
                                }
                                className={checkboxClass}
                                title={`Select all ${module.label} permissions`}
                              />
                              <span className="font-semibold text-slate-800">
                                {module.label}
                              </span>
                            </div>
                          </td>

                          {ACTIONS.map((action) => {
                            if (!module.actions.includes(action)) {
                              return (
                                <td
                                  key={action}
                                  className="px-3 py-3 text-center"
                                >
                                  <span className="font-bold text-slate-300">
                                    &mdash;
                                  </span>
                                </td>
                              );
                            }

                            const permission = `${module.name}.${action}`;

                            return (
                              <td
                                key={action}
                                className="px-3 py-3 text-center"
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(
                                    permissionsState[permission],
                                  )}
                                  onChange={() =>
                                    handlePermissionToggle(permission)
                                  }
                                  className={checkboxClass}
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-emerald-100 pt-4">
                <button
                  type="submit"
                  disabled={actionLoading || !roleName.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={14} />
                  {actionLoading
                    ? "Saving..."
                    : selectedRole
                      ? "Update Role"
                      : "Save Role"}
                </button>

                {selectedRole && (
                  <button
                    type="button"
                    onClick={handleNewRole}
                    disabled={actionLoading}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50"
                  >
                    <RotateCcw size={13} />
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
