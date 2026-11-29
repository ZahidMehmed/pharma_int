import React, { useState, useEffect } from "react";
import {
  X,
  UserPlus,
  ShieldCheck,
  KeyRound,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  User,
  AtSign,
  Mail,
  Lock,
  Layers,
  CheckCheck,
} from "lucide-react";
import { MODULES } from "../Administration/Module";

const actionsList = ["view", "add", "edit", "delete"];

export default function TeamMemberModal({
  isOpen,
  onClose,
  onSave,
  memberData,
  roles = [],
  loading = false,
  error = null,
}) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountActive, setAccountActive] = useState(true);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    setPopup(null);

    if (memberData) {
      setName(memberData.name || "");
      setUsername(memberData.username || "");
      setEmail(memberData.email || "");
      setPassword("");
      setAccountActive(memberData.isActive ?? true);
      setSelectedRoles(
        (memberData.assignedRoles || []).map((role) =>
          typeof role === "object" ? role._id : role,
        ),
      );

      const formattedPermissions = {};

      (memberData.individualPermissions || []).forEach((permission) => {
        const [module, action] = permission.split(".");
        if (!module || !action) return;

        if (!formattedPermissions[module]) {
          formattedPermissions[module] = {};
        }

        formattedPermissions[module][action] = true;
      });

      setPermissions(formattedPermissions);
    } else {
      setName("");
      setUsername("");
      setEmail("");
      setPassword("");
      setAccountActive(true);
      setSelectedRoles([]);
      setPermissions({});
    }
  }, [memberData, isOpen]);

  useEffect(() => {
    if (!error || !isOpen) return;

    setPopup({
      type: "error",
      message: error,
    });
  }, [error, isOpen]);

  useEffect(() => {
    if (!popup) return;

    const timer = setTimeout(() => {
      if (popup.type === "success") {
        onClose();
      } else {
        setPopup(null);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [popup, onClose]);

  if (!isOpen) return null;

  const handleRoleToggle = (roleId) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId],
    );
  };

  const handlePermissionChange = (moduleName, action) => {
    setPermissions((prev) => ({
      ...prev,
      [moduleName]: {
        ...prev[moduleName],
        [action]: !prev[moduleName]?.[action],
      },
    }));
  };

  const isRowAllSelected = (module) => {
    const allowed = actionsList.filter((a) => module.actions.includes(a));
    if (allowed.length === 0) return false;
    return allowed.every((action) =>
      Boolean(permissions[module.name]?.[action]),
    );
  };

  const handleToggleRowAll = (module) => {
    const allowed = actionsList.filter((a) => module.actions.includes(a));
    const allChecked = isRowAllSelected(module);

    setPermissions((prev) => {
      const nextModule = { ...(prev[module.name] || {}) };
      allowed.forEach((action) => {
        nextModule[action] = !allChecked;
      });
      return {
        ...prev,
        [module.name]: nextModule,
      };
    });
  };

  const handleSelectAllPermissions = () => {
    const allPerms = {};
    MODULES.forEach((module) => {
      allPerms[module.name] = {};
      module.actions.forEach((action) => {
        allPerms[module.name][action] = true;
      });
    });
    setPermissions(allPerms);
  };

  const handleClearAllPermissions = () => {
    setPermissions({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPopup(null);

    const individualPermissions = Object.entries(permissions).flatMap(
      ([module, moduleActions]) =>
        actionsList
          .filter((action) => moduleActions?.[action])
          .map((action) => `${module}.${action}`),
    );

    const formData = {
      name: name.trim(),
      username: username.trim(),
      email: email.trim(),
      isActive: accountActive,
      assignedRoles: selectedRoles,
      individualPermissions,
    };

    if (password.trim()) {
      formData.password = password;
    }

    if (memberData?._id) {
      formData._id = memberData._id;
    }

    try {
      await onSave(formData);
      setPopup({
        type: "success",
        message: memberData
          ? "Team member updated successfully."
          : "Team member added successfully.",
      });
    } catch (err) {
      setPopup({
        type: "error",
        message:
          err?.message ||
          err?.response?.data?.message ||
          "Something went wrong. Please try again.",
      });
    }
  };

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                <UserPlus size={16} className="text-white" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold tracking-tight">
                  {memberData ? "Edit permissions" : "Add team member"}
                </h2>
                <p className="mt-0.5 truncate text-[10px] text-emerald-100">
                  Assign shared roles or individual module permissions.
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

        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-3.5 text-xs sm:p-4">
          <form
            id="team-permissions-form"
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            <div className="space-y-3 rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Account Details
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Profile
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <AtSign
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="text"
                      required
                      placeholder="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Password{" "}
                    {!memberData && <span className="text-rose-500">*</span>}
                  </label>
                  <div className="relative">
                    <Lock
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      type="password"
                      required={!memberData}
                      minLength={memberData ? undefined : 8}
                      placeholder={
                        memberData
                          ? "Leave blank to keep same"
                          : "Min 8 characters"
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-emerald-100/80 bg-emerald-50/40 px-3 py-2">
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    Account active
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Allow login and system access
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      accountActive
                        ? "bg-green-100 text-green-800 ring-1 ring-green-300"
                        : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        accountActive ? "bg-green-600" : "bg-slate-400"
                      }`}
                    />
                    {accountActive ? "Active" : "Inactive"}
                  </span>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={accountActive}
                    onClick={() => setAccountActive((prev) => !prev)}
                    className={`relative h-5 w-9 rounded-full transition-colors ${
                      accountActive ? "bg-green-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
                        accountActive ? "right-0.5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 to-white p-3.5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <ShieldCheck size={14} className="text-emerald-600" />
                    Shared roles
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Permissions from selected roles and individual permissions
                    are combined.
                  </p>
                </div>
                <span className="rounded-full bg-green-100/80 px-2 py-0.5 text-[10px] font-semibold text-green-800">
                  {selectedRoles.length} Selected
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {roles.map((role) => {
                  const checked = selectedRoles.includes(role._id);
                  return (
                    <label
                      key={role._id}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                        checked
                          ? "border-emerald-400 bg-emerald-50/80 text-emerald-900 shadow-sm"
                          : "border-emerald-100 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40"
                      }`}
                    >
                      <span className="truncate text-xs font-medium">
                        {role.name}
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleRoleToggle(role._id)}
                        className="h-4 w-4 shrink-0 cursor-pointer rounded border-emerald-300 text-green-600 focus:ring-emerald-500"
                      />
                    </label>
                  );
                })}
                {roles.length === 0 && (
                  <p className="col-span-full py-2 text-center text-xs text-slate-400">
                    No roles found. Please create a role first.
                  </p>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-emerald-200/70 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-2 border-b border-emerald-100 bg-emerald-50/40 p-3.5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <KeyRound size={14} className="text-emerald-600" />
                    Individual permissions
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Toggle individual actions or click <strong>All</strong> on a
                    row to select/deselect all 4 permissions at once.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSelectAllPermissions}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-700 transition hover:bg-emerald-50"
                  >
                    <CheckCheck size={12} />
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllPermissions}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Clear all
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-emerald-100 bg-emerald-50/70 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <tr>
                      <th className="px-4 py-2.5">Module</th>
                      <th className="px-3 py-2.5 text-center">All (4)</th>
                      <th className="px-3 py-2.5 text-center">View</th>
                      <th className="px-3 py-2.5 text-center">Add</th>
                      <th className="px-3 py-2.5 text-center">Edit</th>
                      <th className="px-3 py-2.5 text-center">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-100/70">
                    {MODULES.map((module) => {
                      const rowAllChecked = isRowAllSelected(module);
                      return (
                        <tr
                          key={module.name}
                          className="transition-colors hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-slate-800">
                            <span className="inline-flex items-center gap-1.5">
                              <Layers
                                size={12}
                                className="text-emerald-600/80"
                              />
                              {module.label}
                            </span>
                          </td>

                          <td className="px-3 py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleRowAll(module)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
                                rowAllChecked
                                  ? "border-green-600 bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-sm"
                                  : "border-emerald-200 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              <input
                                type="checkbox"
                                readOnly
                                checked={rowAllChecked}
                                className="h-3 w-3 cursor-pointer rounded border-emerald-300 text-green-600"
                              />
                              All
                            </button>
                          </td>

                          {actionsList.map((action) => (
                            <td
                              key={action}
                              className="px-3 py-2.5 text-center"
                            >
                              {module.actions.includes(action) ? (
                                <input
                                  type="checkbox"
                                  checked={Boolean(
                                    permissions[module.name]?.[action],
                                  )}
                                  onChange={() =>
                                    handlePermissionChange(module.name, action)
                                  }
                                  className="h-4 w-4 cursor-pointer rounded border-emerald-300 text-green-600 focus:ring-emerald-500"
                                />
                              ) : (
                                <span className="font-bold text-slate-300">
                                  &mdash;
                                </span>
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </form>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-emerald-100 bg-white px-4 py-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="team-permissions-form"
            disabled={loading || popup?.type === "success"}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 px-4 py-2 text-[11px] font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-green-700 hover:via-emerald-700 hover:to-green-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            {loading
              ? "Saving..."
              : memberData
                ? "Update user & permissions"
                : "Save user & permissions"}
          </button>
        </div>
      </div>

      {popup && (
        <div
          role="alert"
          className={`fixed right-5 top-5 z-[60] flex items-center gap-3 rounded-xl border bg-white px-4 py-3 text-xs font-medium shadow-xl ${
            popup.type === "success"
              ? "border-emerald-300 text-emerald-700"
              : "border-rose-200 text-rose-600"
          }`}
        >
          {popup.type === "success" ? (
            <CheckCircle2 size={17} className="shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle size={17} className="shrink-0" />
          )}
          <span>{popup.message}</span>
        </div>
      )}
    </div>
  );
}
