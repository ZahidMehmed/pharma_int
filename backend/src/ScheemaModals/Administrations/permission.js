const MODULE_PERMISSIONS = {
  activityLogs: ["view"],
  brands: ["view", "add", "edit", "delete"],
  categories: ["view", "add", "edit", "delete"],
  customers: ["view", "add", "edit", "delete"],
  dashboard: ["view"],
  expenseCategories: ["view", "add", "edit", "delete"],
  expenses: ["view", "add", "edit", "delete"],
  inventory: ["view"],
  payments: ["view", "add"],
  customerLedger: ["view"],
  supplierLedger: ["view"],
  products: ["view", "add", "edit", "delete"],
  purchaseReturns: ["view", "add"],
  purchases: ["view", "add"],
  reports: ["view"],
  roles: ["view", "add", "edit", "delete"],
  salesReturns: ["view", "add"],
  sales: ["view", "add"],
  settings: ["view", "edit"],
  stockAdjustments: ["view", "add"],
  suppliers: ["view", "add", "edit", "delete"],
  units: ["view", "add", "edit", "delete"],
  users: ["view", "add", "edit", "delete"],
  employee: ["view", "add", "edit", "status"],
  shift: ["view", "add", "edit", "delete"],
  attendance: ["view", "add", "edit", "delete"],
  leaveType: ["view", "add", "edit", "delete"],
  leave: ["view", "add", "edit", "delete", "status"],
};

const ALL_PERMISSIONS = Object.entries(MODULE_PERMISSIONS).flatMap(
  ([module, actions]) => actions.map((action) => `${module}.${action}`),
);

module.exports = { MODULE_PERMISSIONS, ALL_PERMISSIONS };
