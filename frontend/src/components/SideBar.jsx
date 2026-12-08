import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  LogOut,
  X,
  FileText,
  Truck,
  Award,
  Boxes,
  LayersPlus,
  CornerDownLeft,
  CircleDollarSign,
  HandCoins,
  CreditCard,
  ChartNoAxesColumn,
  Group,
  UserRoundCheck,
  Settings,
  Logs,
  CalendarClock,
  ShieldCheck,
  ArrowRight,
  Loader2,
  Power,
  Pill,
  Stethoscope,
  Search,
  ChevronDown,
  Sparkles,
  UserGroup,
} from "lucide-react";
import { hasPermission } from "../utils/hasPermission";
import { useSelector } from "react-redux";
const menuGroups = [
  {
    title: "Workspace",
    badge: "Core",
    items: [
      {
        icon: LayoutDashboard,
        label: "Overview",
        path: "/",
        module: "dashboard",
      },
      {
        icon: FileText,
        label: "Sales & invoices",
        path: "/sales-invoices",
        module: "sales",
      },
      {
        icon: ShoppingBag,
        label: "Purchases",
        path: "/purchases",
        module: "purchases",
      },
      {
        icon: Truck,
        label: "Distributors",
        path: "/distributors",
        module: "suppliers",
      },
    ],
  },
  {
    title: "Inventory",
    badge: "Pharma",
    items: [
      { icon: Pill, label: "Medicines", path: "/products", module: "products" },
      {
        icon: Stethoscope,
        label: "Formula and theorpatic",
        path: "/formula",
        module: "products",
      },
      {
        icon: Award,
        label: "Company / Manufacturer",
        path: "/company",
        module: "brands",
      },
      { icon: Boxes, label: "Units", path: "/units", module: "units" },
      {
        icon: LayersPlus,
        label: "Stock Overview",
        path: "/stocks",
        module: "inventory",
      },
    ],
  },

  {
    title: "Accounting",
    badge: "Ledger",
    items: [
      {
        icon: CornerDownLeft,
        label: "Sales Return",
        path: "/sale-return",
        module: "salesReturns",
      },
      {
        icon: CornerDownLeft,
        label: "Purchase Return",
        path: "/purchase-return",
        module: "purchaseReturns",
      },
      {
        icon: CircleDollarSign,
        label: "Expense",
        path: "/expense",
        module: "expenses",
      },
      {
        icon: HandCoins,
        label: "Expense Categories",
        path: "/exense-categories",
        module: "expenseCategories",
      },
      {
        icon: CreditCard,
        label: "Payments",
        path: "/payments",
        module: "payments",
      },
      {
        icon: ChartNoAxesColumn,
        label: "Reports",
        path: "/reports",
        module: "reports",
      },
    ],
  },

  {
    title: "Employee and Attendace",
    badge: "attendance",
    items: [
      {
        icon: UserRoundCheck,
        label: "Attendance",
        path: "/attendance",
        module: "attendance",
      },

      {
        icon: UserRoundCheck,
        label: "Leaves",
        path: "/leaves",
        module: "leaves",
      },
      {
        icon: UserRoundCheck,
        label: "Leave Type",
        path: "/leave-type",
        module: "attendance",
        rolesOnly: true,
      },
      {
        icon: UserGroup,
        label: "Employees",
        path: "/employees",
        module: "employees",
        rolesOnly: true,
      },
      {
        icon: CalendarClock,
        label: "Shift",
        path: "/shift",
        module: "shift",
        rolesOnly: true,
      },
    ],
  },

  {
    title: "Administration",
    badge: "System",
    items: [
      {
        icon: Group,
        label: "Team & Permissions",
        path: "/team-permissions",
        module: "users",
        rolesOnly: true,
      },
      {
        icon: UserRoundCheck,
        label: "Roles",
        path: "/team-roles",
        module: "roles",
        rolesOnly: true,
      },
      {
        icon: Settings,
        label: "Settings",
        path: "/setting",
        module: "settings",
      },
      {
        icon: Logs,
        label: "Activity Log",
        path: "/activity-log",
        module: "activityLogs",
        rolesOnly: true,
      },
    ],
  },
];

export default function Sidebar({
  open,
  onClose,
  business = {},
  profile = {},
  showLogoutModal,
  setShowLogoutModal,
  onLogout,
  loggingOut = false,
}) {
  const [navSearch, setNavSearch] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const { roles = [] } = useSelector((state) => state.auth);
  const roleSlugs = roles.map((role) =>
    (typeof role === "string" ? role : role?.slug || "").toLowerCase(),
  );
  const canManageEmployees = roleSlugs.some((slug) =>
    ["super-admin", "owner"].includes(slug),
  );
  const closeSidebar = () => {
    if (window.innerWidth < 1024) onClose();
  };

  const toggleGroup = (title) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const normalizedQuery = navSearch.trim().toLowerCase();

  const filteredGroups = menuGroups
    .map((group) => {
      const matchedItems = group.items.filter(
        (item) =>
          (!item.rolesOnly || canManageEmployees) &&
          (!normalizedQuery ||
            item.label.toLowerCase().includes(normalizedQuery) ||
            group.title.toLowerCase().includes(normalizedQuery)),
      );

      return { ...group, items: matchedItems };
    })
    .filter((group) => group.items.length > 0);
  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-emerald-500/20 bg-gradient-to-b from-[#041d15] via-[#06261c] to-[#041812] text-white shadow-2xl transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 border-b border-emerald-500/15 bg-emerald-950/40 px-3.5 py-3">
          <Link
            to="/"
            onClick={closeSidebar}
            style={{ textDecoration: "none" }}
            className="flex min-w-0 items-center gap-2.5 !no-underline"
          >
            {business.logo ? (
              <div className="flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-400/25 bg-white/95 p-1 shadow-sm">
                <img
                  src={business.logo}
                  alt="Business logo"
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-md shadow-emerald-600/30">
                <Pill size={18} />
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-white">
                {business.businessName || "myHissab"}
              </p>
              <p className="flex items-center gap-1 text-[10px] font-medium text-emerald-300/80">
                <Sparkles size={10} className="text-emerald-400" />
                <span>Pharmacy & Ledger</span>
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-emerald-500/20 bg-emerald-900/40 p-1.5 text-emerald-200 transition hover:bg-emerald-800/60 hover:text-white lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        {/* Quick Menu Filter */}
        <div className="px-3 pt-3 pb-1">
          <div className="relative">
            <Search
              size={13}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-emerald-400/80"
            />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Jump to menu..."
              className="w-full rounded-xl border border-emerald-500/20 bg-emerald-950/60 py-1.5 pl-8 pr-7 text-[11px] text-emerald-50 outline-none transition placeholder:text-emerald-300/45 focus:border-emerald-400/60 focus:bg-emerald-950 focus:ring-2 focus:ring-emerald-500/20"
            />
            {navSearch && (
              <button
                type="button"
                onClick={() => setNavSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-emerald-300/60 hover:text-white"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
          {filteredGroups.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/15 bg-emerald-950/40 px-3 py-6 text-center">
              <p className="text-xs font-medium text-emerald-200/80">
                No matching menu item
              </p>
              <button
                type="button"
                onClick={() => setNavSearch("")}
                className="mt-2 rounded-lg bg-emerald-600/25 px-2.5 py-1 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-600/40"
              >
                Clear filter
              </button>
            </div>
          ) : (
            filteredGroups.map((group) => {
              const isCollapsed =
                !normalizedQuery && collapsedGroups[group.title];

              return (
                <div key={group.title} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.title)}
                    className="group flex w-full items-center justify-between rounded-lg px-2 py-1 text-left transition hover:bg-emerald-900/30"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/80 group-hover:text-emerald-200">
                        {group.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {group.badge && (
                        <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300 ring-1 ring-emerald-400/20">
                          {group.badge}
                        </span>
                      )}
                      {!normalizedQuery && (
                        <ChevronDown
                          size={12}
                          className={`text-emerald-400/70 transition-transform duration-200 ${
                            isCollapsed ? "-rotate-90" : "rotate-0"
                          }`}
                        />
                      )}
                    </div>
                  </button>

                  {!isCollapsed && (
                    <div className="space-y-0.5 pt-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;

                        return (
                          <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
                            onClick={closeSidebar}
                            style={{
                              textDecoration: "none",
                              borderBottom: "none",
                              boxShadow: "none",
                              outline: "none",
                            }}
                            className={({ isActive }) =>
                              `group relative flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150 !no-underline ${
                                isActive
                                  ? "bg-gradient-to-r from-green-600 via-emerald-600 to-green-500 !text-white shadow-md shadow-emerald-950/60 ring-1 ring-emerald-300/30"
                                  : "!text-emerald-100/80 hover:bg-emerald-900/45 hover:!text-white"
                              }`
                            }
                          >
                            {({ isActive }) => (
                              <>
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                    isActive
                                      ? "bg-white/20 text-white"
                                      : "bg-emerald-900/50 text-emerald-300/85 group-hover:bg-emerald-800/70 group-hover:text-emerald-200"
                                  }`}
                                >
                                  <Icon size={15} />
                                </span>

                                <span
                                  style={{ textDecoration: "none" }}
                                  className="flex-1 truncate no-underline"
                                >
                                  {item.label}
                                </span>

                                {isActive && (
                                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white shadow-sm" />
                                )}
                              </>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Profile & Sign Out Footer */}
        <div className="space-y-2 border-t border-emerald-500/15 bg-emerald-950/50 p-3">
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="group flex w-full items-center gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-900/35 px-3 py-2 text-xs font-semibold text-emerald-100/90 transition-all hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-300"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-950/70 text-emerald-300 transition-colors group-hover:bg-rose-500/20 group-hover:text-rose-300">
              <LogOut size={14} />
            </span>
            <span>Sign out</span>
            <ArrowRight
              size={13}
              className="ml-auto opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
            />
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !loggingOut) {
              setShowLogoutModal(false);
            }
          }}
        >
          <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-emerald-200/80 bg-[#F4FBF7] shadow-2xl">
            <div className="bg-gradient-to-r from-green-700 via-emerald-600 to-green-500 px-4 py-3 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30">
                    <LogOut size={16} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold">Sign out</h2>
                    <p className="text-[10px] text-emerald-100">
                      End your current session
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  disabled={loggingOut}
                  className="rounded-xl bg-white/10 p-1.5 text-white/85 transition hover:bg-white/20 hover:text-white disabled:opacity-40"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="space-y-3.5 p-4">
              <p className="text-xs leading-relaxed text-slate-600">
                Are you sure you want to sign out of your account? You will need
                to sign in again to access your workspace.
              </p>

              <div className="flex items-center gap-3 rounded-xl border border-emerald-200/80 bg-white p-3 shadow-sm">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-green-600 to-emerald-600 text-xs font-bold text-white">
                  {profile?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-800">
                    {profile?.name || "Current User"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {profile?.email || "Active Account"}
                  </p>
                </div>

                <ShieldCheck size={17} className="shrink-0 text-emerald-600" />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  disabled={loggingOut}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  disabled={loggingOut}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-rose-700 hover:to-red-700 disabled:opacity-70"
                >
                  {loggingOut ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Signing out...
                    </>
                  ) : (
                    <>
                      <Power size={14} />
                      Confirm
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 border-t border-emerald-100 bg-white px-4 py-2.5">
              <ShieldCheck size={12} className="text-emerald-600" />
              <span className="text-[10px] font-medium text-slate-500">
                Your session will be securely closed
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
