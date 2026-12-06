import React, { useState, useEffect, useMemo } from "react";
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

const actionsList = [...new Set(MODULES.flatMap((module) => module.actions))];

const formatPermissions = (list = []) => {
  const result = {};

  if (!Array.isArray(list)) return result;

  list.forEach((permission) => {
    let module;
    let actions = [];

    if (typeof permission === "string") {
      const [moduleName, action] = permission.split(".");

      module = moduleName;
      actions = [action];
    } else if (permission && typeof permission === "object") {
      module = permission.module;

      if (Array.isArray(permission.actions)) {
        actions = permission.actions;
      } else if (typeof permission.action === "string") {
        actions = [permission.action];
      }
    }

    if (!module || !actions.length) return;

    const moduleConfig = MODULES.find((item) => item.name === module);
    if (!moduleConfig) return;

    if (!result[module]) result[module] = {};

    actions.forEach((action) => {
      if (moduleConfig.actions.includes(action)) {
        result[module][action] = true;
      }
    });
  });

  return result;
};

const getPermissionList = (permissions = {}) =>
  MODULES.flatMap((module) =>
    module.actions
      .filter((action) => permissions[module.name]?.[action])
      .map((action) => `${module.name}.${action}`),
  );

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

  const selectedRole = useMemo(
    () =>
      roles.find((role) => String(role._id) === String(selectedRoles[0] || "")),
    [roles, selectedRoles],
  );

  useEffect(() => {
    if (!isOpen) return;

    setPopup(null);

    if (memberData) {
      setName(memberData.name || "");
      setUsername(memberData.username || "");
      setEmail(memberData.email || "");
      setPassword("");
      setAccountActive(memberData.isActive ?? true);

      const assignedRole = memberData.assignedRoles?.[0];
      const roleId =
        typeof assignedRole === "object" ? assignedRole?._id : assignedRole;

      setSelectedRoles(roleId ? [String(roleId)] : []);

      setPermissions(formatPermissions(memberData.individualPermissions || []));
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

  const inputClass =
    "w-full rounded-xl border border-emerald-200/80 bg-emerald-50/30 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-100";

  const handleRoleToggle = (roleId) => {
    const id = String(roleId);
    const currentId = String(selectedRoles[0] || "");

    if (currentId === id) {
      setSelectedRoles([]);
      setPermissions({});
      return;
    }

    const role = roles.find((item) => String(item._id) === id);

    setSelectedRoles([id]);
    setPermissions(formatPermissions(role?.permissions || []));
  };

  const handlePermissionChange = (moduleName, action) => {
    setPermissions((prev) => {
      const next = { ...prev };
      const nextModule = { ...(prev[moduleName] || {}) };

      if (nextModule[action]) {
        delete nextModule[action];
      } else {
        nextModule[action] = true;
      }

      if (Object.keys(nextModule).length) {
        next[moduleName] = nextModule;
      } else {
        delete next[moduleName];
      }

      return next;
    });
  };

  const isRowAllSelected = (module) =>
    module.actions.length > 0 &&
    module.actions.every((action) => permissions[module.name]?.[action]);

  const handleToggleRowAll = (module) => {
    const allChecked = isRowAllSelected(module);

    setPermissions((prev) => {
      const next = { ...prev };
      const nextModule = { ...(prev[module.name] || {}) };

      module.actions.forEach((action) => {
        if (allChecked) {
          delete nextModule[action];
        } else {
          nextModule[action] = true;
        }
      });

      if (Object.keys(nextModule).length) {
        next[module.name] = nextModule;
      } else {
        delete next[module.name];
      }

      return next;
    });
  };

  const handleSelectAllPermissions = () => {
    const next = {};

    MODULES.forEach((module) => {
      next[module.name] = {};

      module.actions.forEach((action) => {
        next[module.name][action] = true;
      });
    });

    setPermissions(next);
  };

  const handleClearAllPermissions = () => {
    setPermissions({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPopup(null);

    if (!name.trim() || !username.trim() || !email.trim()) {
      setPopup({
        type: "error",
        message: "Please fill all required account details.",
      });
      return;
    }

    if (!memberData && password.trim().length < 8) {
      setPopup({
        type: "error",
        message: "Password must be at least 8 characters.",
      });
      return;
    }

    const individualPermissions = getPermissionList(permissions);

    const formData = {
      name: name.trim(),
      username: username.trim(),
      email: email.trim(),
      isActive: accountActive,
      assignedRoles: selectedRoles,
      individualPermissions,
      permissionsCustomized: true,
    };

    if (password.trim()) {
      formData.password = password.trim();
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
          err?.response?.data?.message ||
          err?.message ||
          "Something went wrong. Please try again.",
      });
    }
  };

  const selectedCount = getPermissionList(permissions).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 px-4 py-6 backdrop-blur-sm">
      <div className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl">
        <div className="shrink-0 bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <UserPlus size={18} />
              <div>
                <h2 className="text-sm font-bold">
                  {memberData ? "Edit permissions" : "Add team member"}
                </h2>
                <p className="text-[10px] text-emerald-100">
                  Assign one shared role or customize individual permissions.
                </p>
              </div>
            </div>

            <button type="button" onClick={onClose}>
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto p-3.5 sm:p-4">
          <form
            id="team-permissions-form"
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            <div className="space-y-3 rounded-xl border border-emerald-100 bg-white p-3.5 shadow-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Account Details
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">
                    Name *
                  </label>
                  <div className="relative">
                    <User
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      required
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold">
                    Username *
                  </label>
                  <div className="relative">
                    <AtSign
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
                    />
                    <input
                      required
                      placeholder="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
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
                  <label className="mb-1 block text-[11px] font-semibold">
                    Password {!memberData && "*"}
                  </label>
                  <div className="relative">
                    <Lock
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600"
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

              <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/40 px-3 py-2">
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    Account active
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Allow login and system access
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={accountActive}
                  onClick={() => setAccountActive((prev) => !prev)}
                  className={`relative h-5 w-9 rounded-full ${
                    accountActive ? "bg-green-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm ${
                      accountActive ? "right-0.5" : "left-0.5"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-emerald-200/70 bg-gradient-to-b from-emerald-50/70 to-white p-3.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <ShieldCheck size={14} className="text-emerald-600" />
                    Shared roles
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Select one role and customize its permissions below.
                  </p>
                </div>

                <span className="rounded-full bg-green-100 px-2 py-1 text-[10px] font-semibold text-green-800">
                  {selectedRoles.length ? "1 Selected" : "None"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {roles.map((role) => {
                  const checked =
                    String(selectedRoles[0] || "") === String(role._id);

                  return (
                    <label
                      key={role._id}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                        checked
                          ? "border-emerald-400 bg-emerald-50 text-emerald-900 shadow-sm"
                          : "border-emerald-100 bg-white text-slate-700 hover:border-emerald-300"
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

                {!roles.length && (
                  <p className="col-span-full py-2 text-center text-xs text-slate-400">
                    No roles found. Please create a role first.
                  </p>
                )}
              </div>

              {selectedRole && (
                <div className="rounded-lg border border-emerald-100 bg-white px-3 py-2">
                  <p className="text-[11px] font-semibold text-emerald-700">
                    {selectedRole.name} role selected
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {
                      getPermissionList(
                        formatPermissions(selectedRole.permissions || []),
                      ).length
                    }{" "}
                    role permissions loaded.
                  </p>
                </div>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-emerald-200/70 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-2 border-b border-emerald-100 bg-emerald-50/40 p-3.5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <KeyRound size={14} className="text-emerald-600" />
                    Individual permissions
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-800">
                      {selectedCount} selected
                    </span>
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Select permissions separately for every module.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSelectAllPermissions}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-50"
                  >
                    <CheckCheck size={12} />
                    Select all
                  </button>

                  <button
                    type="button"
                    onClick={handleClearAllPermissions}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Clear all
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full whitespace-nowrap text-left text-xs">
                  <thead className="border-b border-emerald-100 bg-emerald-50/70 text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <tr>
                      <th className="px-4 py-2.5">Module</th>
                      <th className="px-3 py-2.5 text-center">All</th>

                      {actionsList.map((action) => (
                        <th key={action} className="px-3 py-2.5 text-center">
                          {action}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-emerald-100/70">
                    {MODULES.map((module) => {
                      const rowAllChecked = isRowAllSelected(module);

                      return (
                        <tr
                          key={module.name}
                          className="hover:bg-emerald-50/40"
                        >
                          <td className="px-4 py-2.5 font-semibold text-slate-800">
                            <span className="inline-flex items-center gap-1.5">
                              <Layers size={12} className="text-emerald-600" />
                              {module.label}
                            </span>
                          </td>

                          <td className="px-3 py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleRowAll(module)}
                              className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold ${
                                rowAllChecked
                                  ? "border-green-600 bg-green-600 text-white"
                                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {rowAllChecked ? "✓ All" : "All"}
                            </button>
                          </td>

                          {actionsList.map((action) => (
                            <td
                              key={action}
                              className="px-3 py-2.5 text-center"
                            >
                              {module.actions.includes(action) ? (
                                <div className="flex justify-center">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(
                                      permissions[module.name]?.[action],
                                    )}
                                    onChange={() =>
                                      handlePermissionChange(
                                        module.name,
                                        action,
                                      )
                                    }
                                    className="h-4 w-4 cursor-pointer rounded border-emerald-300 text-green-600 focus:ring-emerald-500"
                                  />
                                </div>
                              ) : (
                                <span className="font-bold text-slate-300">
                                  —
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
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="team-permissions-form"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2 text-[11px] font-semibold text-white shadow-sm hover:from-green-700 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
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
            <CheckCircle2 size={17} />
          ) : (
            <AlertCircle size={17} />
          )}
          <span>{popup.message}</span>
        </div>
      )}
    </div>
  );
}
