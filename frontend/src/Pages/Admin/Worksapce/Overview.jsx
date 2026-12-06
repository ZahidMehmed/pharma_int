import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Box,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardList,
  Package2,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingDown,
  TrendingUp,
  FlaskConical,
  Van,
  Users,
  Wallet,
  X,
  Pill,
  VanIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  getSalesReports,
  getPurchaseReports,
  getExpenseReports,
  getPaymentReports,
} from "../../../StoreAndHooks/slices/reportSlice";
import "../../../assets/css/animation.css";
import {
  getProducts,
  getAllProducts,
} from "../../../StoreAndHooks/slices/productSlice";
import { getSupplierList } from "../../../StoreAndHooks/slices/supplierSlice";
import { getCustomerList } from "../../../StoreAndHooks/slices/customerSlice";
import { getAllSaleInvoices } from "../../../StoreAndHooks/slices/saleInvoiceSlice";
import { useDateFormat } from "../../../StoreAndHooks/hooks/useDateFormat";
import { getCategoryList } from "../../../StoreAndHooks/slices/categorySlice";
const dateOptions = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "Last 7 Days", value: "last-7-days" },
  { label: "Last 15 Days", value: "last-15-days" },
  { label: "Last 30 Days", value: "last-30-days" },
  { label: "Last 60 Days", value: "last-60-days" },
  { label: "Last 90 Days", value: "last-90-days" },
  { label: "Last 6 Months", value: "last-6-months" },
  { label: "Last 1 Year", value: "last-1-year" },
  { label: "Custom Date Range", value: "custom" },
  { label: "All Data", value: "all" },
];

const formatAmount = (amount) =>
  Number(amount || 0).toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  });

const dateToString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDateRange = (period) => {
  const today = new Date();
  const start = new Date(today);
  const end = new Date(today);

  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);

  if (period === "all") return { startDate: "", endDate: "" };

  if (period === "yesterday") {
    start.setDate(start.getDate() - 1);
    end.setDate(end.getDate() - 1);
  }

  const days = {
    "last-7-days": 7,
    "last-15-days": 15,
    "last-30-days": 30,
    "last-60-days": 60,
    "last-90-days": 90,
  };

  if (days[period]) start.setDate(start.getDate() - days[period] + 1);
  if (period === "last-6-months") start.setMonth(start.getMonth() - 6);
  if (period === "last-1-year") start.setFullYear(start.getFullYear() - 1);

  return {
    startDate: dateToString(start),
    endDate: dateToString(end),
  };
};

const getRecordDate = (item, type) => {
  if (type === "weekly") {
    return (
      item.weekStart ||
      item.periodStartDate ||
      item.startDate ||
      item.period ||
      item.date
    );
  }

  if (type === "monthly") {
    return (
      item.monthStartDate ||
      item.periodStartDate ||
      item.startDate ||
      item.period ||
      item.date
    );
  }

  return (
    item.periodStartDate ||
    item.date ||
    item.period ||
    item.startDate ||
    item.createdAt
  );
};

const getRecordAmount = (item, reportType) => {
  if (reportType === "sales") {
    return Number(item.totalSales ?? item.netSales ?? 0);
  }

  if (reportType === "purchases") {
    return Number(
      item.netPurchases ?? item.totalPurchases ?? item.totalPurchase ?? 0,
    );
  }

  return Number(item.totalExpenses ?? 0);
};

const getChartData = (sales, purchases, expenses, type) => {
  const grouped = {};

  const addRecords = (records, reportType) => {
    if (!Array.isArray(records)) return;

    records.forEach((item) => {
      const date = getRecordDate(item, type);
      if (!date) return;

      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) return;

      const key = dateToString(parsedDate);

      if (!grouped[key]) {
        grouped[key] = { key, sales: 0, purchases: 0, expenses: 0 };
      }

      grouped[key][reportType] += getRecordAmount(item, reportType);
    });
  };

  addRecords(sales, "sales");
  addRecords(purchases, "purchases");
  addRecords(expenses, "expenses");

  return Object.values(grouped)
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((item) => ({
      ...item,
      revenue: item.sales - item.purchases - item.expenses,
    }));
};

const formatDateLabel = (date) => {
  const parsed = new Date(`${date}T00:00:00`);
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
};

const formatAxisValue = (value) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}m`;
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(Math.round(value));
};

const createSmoothPath = (points) => {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const middleX = (previous.x + point.x) / 2;
    return `${path} C ${middleX} ${previous.y}, ${middleX} ${point.y}, ${point.x} ${point.y}`;
  }, "");
};

const getAxisMaximum = (value) => {
  if (value <= 0) return 100;
  const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
  const normalized = value / magnitude;
  const rounded =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return rounded * magnitude;
};

function PerformanceChart({ data, currency }) {
  const width = 760;
  const height = 280;
  const left = 55;
  const right = 20;
  const top = 20;
  const bottom = 42;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const maxValue = Math.max(
    0,
    ...data.flatMap((item) => [item.sales, item.purchases, item.expenses]),
  );
  const axisMax = getAxisMaximum(maxValue);
  const getX = (index) =>
    data.length === 1
      ? left + chartWidth / 2
      : left + (index / (data.length - 1)) * chartWidth;
  const getY = (value) =>
    top + chartHeight - (Math.max(0, value) / axisMax) * chartHeight;

  const series = [
    {
      key: "sales",
      label: "Sales",
      color: "#16A34A",
      gradient: "salesGradient",
    },
    {
      key: "purchases",
      label: "Purchases",
      color: "#0D9488",
      gradient: "purchaseGradient",
    },
    {
      key: "expenses",
      label: "Expenses",
      color: "#F59E0B",
      gradient: "expenseGradient",
    },
  ];

  const labelIndexes =
    data.length <= 6
      ? data.map((_, index) => index)
      : Array.from(
          new Set(
            Array.from({ length: 6 }, (_, index) =>
              Math.round((index / 5) * (data.length - 1)),
            ),
          ),
        );

  return (
    <div className="w-full min-w-0">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="pharma-chart h-auto w-full overflow-visible"
        role="img"
        aria-label="Sales, purchases and expenses performance chart"
      >
        <defs>
          <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16A34A" stopOpacity=".25" />
            <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="purchaseGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D9488" stopOpacity=".15" />
            <stop offset="100%" stopColor="#0D9488" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity=".13" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3, 4].map((index) => {
          const value = (axisMax / 4) * (4 - index);
          const y = getY(value);

          return (
            <g key={index}>
              <line
                x1={left}
                y1={y}
                x2={width - right}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="4 6"
              />
              <text
                x={left - 10}
                y={y + 4}
                fill="#94A3B8"
                fontSize="11"
                textAnchor="end"
              >
                {formatAxisValue(value)}
              </text>
            </g>
          );
        })}

        {series.map((item) => {
          const points = data.map((record, index) => ({
            x: getX(index),
            y: getY(record[item.key]),
            value: record[item.key],
            date: record.key,
          }));

          const linePath = createSmoothPath(points);
          const areaPath = points.length
            ? `${linePath} L ${points[points.length - 1].x} ${top + chartHeight} L ${points[0].x} ${top + chartHeight} Z`
            : "";

          return (
            <g key={item.key}>
              <path
                d={areaPath}
                fill={`url(#${item.gradient})`}
                className="chart-area"
              />
              <path
                d={linePath}
                fill="none"
                stroke={item.color}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="chart-line"
              />
              {points.map((point, index) => (
                <g key={index}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="5"
                    fill="#FFFFFF"
                    stroke={item.color}
                    strokeWidth="2.5"
                    className="chart-point"
                  />
                  <title>
                    {`${item.label}: ${currency} ${formatAmount(point.value)} (${point.date})`}
                  </title>
                </g>
              ))}
            </g>
          );
        })}

        {labelIndexes.map((index) => (
          <text
            key={index}
            x={getX(index)}
            y={top + chartHeight + 25}
            fill="#94A3B8"
            fontSize="11"
            textAnchor="middle"
          >
            {formatDateLabel(data[index].key)}
          </text>
        ))}
      </svg>

      <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2 px-2">
        {series.map((item) => (
          <div key={item.key} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs font-semibold text-slate-500">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FinancialBreakdown({ data, currency }) {
  const totals = [
    { label: "Sales", key: "sales", color: "#16A34A" },
    { label: "Purchases", key: "purchases", color: "#0D9488" },
    { label: "Expenses", key: "expenses", color: "#F59E0B" },
  ].map((item) => ({
    ...item,
    value: data.reduce((sum, row) => sum + Number(row[item.key] || 0), 0),
  }));

  const maxValue = Math.max(1, ...totals.map((item) => item.value));

  return (
    <div className="space-y-5">
      {totals.map((item, index) => (
        <div
          key={item.key}
          className="breakdown-item"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs font-semibold text-slate-600">
                {item.label}
              </span>
            </div>
            <span className="text-xs font-bold text-slate-800">
              {currency} {formatAmount(item.value)}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="breakdown-bar h-full rounded-full"
              style={{
                width: `${(item.value / maxValue) * 100}%`,
                backgroundColor: item.color,
                animationDelay: `${index * 120}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, accent, currency }) {
  return (
    <div className="pharma-stat group relative min-w-0 overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-4 sm:p-5">
      <div
        className="absolute -right-7 -top-8 h-24 w-24 rounded-full opacity-40 transition-transform duration-500 group-hover:scale-150"
        style={{ background: accent.soft }}
      />
      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 sm:text-sm">
            {title}
          </p>
          <div className="mt-3 flex min-w-0 items-baseline gap-1.5">
            <span className="shrink-0 text-[11px] font-medium text-slate-400">
              {currency}
            </span>
            <h4 className=" text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              {value}
            </h4>
          </div>
          <p className="mt-2 text-[10px] font-medium text-slate-400 sm:text-xs">
            {subtitle}
          </p>
        </div>
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12"
          style={{ background: accent.soft, color: accent.color }}
        >
          <Icon size={21} strokeWidth={2} />
        </div>
      </div>
      <div className="relative mt-4 h-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="stat-progress h-full rounded-full"
          style={{ background: accent.color }}
        />
      </div>
    </div>
  );
}

export default function Overview() {
  const dispatch = useDispatch();
  const formatDate = useDateFormat();

  const reportState = useSelector((state) => state.reports || {});
  const salesReport = reportState.sales || {};
  const purchaseReport = reportState.purchases || {};
  const expenseReport = reportState.expenses || {};
  const salesSummary = salesReport.summary || {};
  const purchaseSummary = purchaseReport.summary || {};
  const expenseSummary = expenseReport.summary || {};
  const paymentReport = reportState.paymentReports || {};
  const { categories = [] } = useSelector((state) => state.categories || {});
  const totalFormula = categories.length;
  const totalSale = Number(
    salesSummary.totalSales ?? salesSummary.netSales ?? 0,
  );
  const totalPurchase = Number(
    purchaseSummary.netPurchases ?? purchaseSummary.totalPurchases ?? 0,
  );

  const totalExpenses = Number(expenseSummary.totalExpenses || 0);
  const netRevenue = totalSale - totalPurchase - totalExpenses;
  const totalReceivables = Number(paymentReport.summary?.totalReceivables || 0);
  const totalPayables = Number(paymentReport.summary?.totalPayables || 0);

  const [showDateModal, setShowDateModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("last-30-days");
  const [performanceType, setPerformanceType] = useState("daily");
  const [dateRange, setDateRange] = useState(() =>
    getDateRange("last-30-days"),
  );
  const [draftPeriod, setDraftPeriod] = useState("last-30-days");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [lowStock, setLowStock] = useState(0);

  const { suppliers = [] } = useSelector((state) => state.suppliers || {});
  const { invoices = [] } = useSelector((state) => state.saleInvoice || {});
  const settings = useSelector(
    (state) => state.businessSettings?.settings || {},
  );
  const business = settings.businessDetails || {};
  const currency = business.currency || "PKR";
  const { allProducts: products = [], allProductsLoading: loading = false } =
    useSelector((state) => state.product || {});
  const totalProducts = products.length;
  useEffect(() => {
    dispatch(
      getAllProducts({
        limit: "all",
      }),
    );
  }, [dispatch]);
  useEffect(() => {
    dispatch(getProducts({ stockFilter: "low-stock" }))
      .unwrap()
      .then((res) => setLowStock(res.data?.length || 0))
      .catch(() => {});

    dispatch(getAllSaleInvoices({ limit: "all" }));
    dispatch(getCustomerList({ limit: "all" }));
    dispatch(getSupplierList({ limit: "all" }));
    dispatch(getCategoryList({ limit: "all" }));
  }, [dispatch]);

  useEffect(() => {
    const params = {
      period: selectedPeriod,
      page: 1,
      limit: "all",
      sortOrder: "asc",
      ...(dateRange.startDate && { startDate: dateRange.startDate }),
      ...(dateRange.endDate && { endDate: dateRange.endDate }),
    };

    dispatch(getSalesReports({ ...params, type: performanceType }));
    dispatch(getPurchaseReports({ ...params, type: performanceType }));
    dispatch(getExpenseReports({ ...params, type: performanceType }));
    dispatch(getPaymentReports({ ...params, view: "all" }));
  }, [dispatch, dateRange, selectedPeriod, performanceType]);

  const chartData = useMemo(
    () =>
      getChartData(
        salesReport.data,
        purchaseReport.data,
        expenseReport.data,
        performanceType,
      ),
    [
      salesReport.data,
      purchaseReport.data,
      expenseReport.data,
      performanceType,
    ],
  );

  const handleOpenDateModal = () => {
    setDraftPeriod(selectedPeriod);
    setShowDateModal(true);
  };

  const handleApplyDate = () => {
    if (draftPeriod === "custom") {
      if (!customStart || !customEnd || customStart > customEnd) return;
      setDateRange({ startDate: customStart, endDate: customEnd });
    } else {
      setDateRange(getDateRange(draftPeriod));
    }

    setSelectedPeriod(draftPeriod);
    setShowDateModal(false);
  };

  const selectedDateLabel =
    dateOptions.find((item) => item.value === selectedPeriod)?.label ||
    "Last 30 Days";

  const isLoading =
    salesReport.loading || purchaseReport.loading || expenseReport.loading;

  const statsData = [
    {
      title: "Total Sales",
      value: formatAmount(totalSale),
      subtitle: "Sales in selected period",
      icon: ShoppingCart,
      accent: { color: "#16A34A", soft: "#DCFCE7" },
    },
    {
      title: "Total Purchases",
      value: formatAmount(totalPurchase),
      subtitle: "Purchases in selected period",
      icon: ShoppingBag,
      accent: { color: "#0D9488", soft: "#CCFBF1" },
    },
    {
      title: "Total Expenses",
      value: formatAmount(totalExpenses),
      subtitle: "Business operating costs",
      icon: Wallet,
      accent: { color: "#D97706", soft: "#FEF3C7" },
    },
    {
      title: "Net Revenue",
      value: formatAmount(netRevenue),
      subtitle: "Sales − Purchases − Expenses",
      icon: ChartNoAxesCombined,
      accent: { color: "#047857", soft: "#D1FAE5" },
    },
  ];

  const recordCount = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: Package2,
      color: "#16A34A",
      bg: "#DCFCE7",
    },
    {
      title: "Low Stock Items",
      value: lowStock,
      icon: Box,
      color: "#D97706",
      bg: "#FEF3C7",
    },
    {
      title: "Generic name / Salts",
      value: totalFormula,
      icon: FlaskConical,
      color: "#0D9488",
      bg: "#CCFBF1",
    },
    {
      title: "Suppliers",
      value: suppliers.length,
      icon: Van,
      color: "#047857",
      bg: "#D1FAE5",
    },
  ];

  const recentInvoices = [...invoices]
    .sort(
      (a, b) =>
        new Date(b.invoiceDate || b.createdAt || 0) -
        new Date(a.invoiceDate || a.createdAt || 0),
    )
    .slice(0, 5);

  return (
    <div className="pharma-dashboard min-w-0 flex-1 font-sans text-slate-800">
      <style>{`
        .pharma-dashboard {
          background: #F4FBF7;
          min-height: 100%;
          padding: 14px;
        }
        .pharma-dashboard * { box-sizing: border-box; }
        .pharma-hero {
          background: linear-gradient(120deg, #14532D 0%, #15803D 52%, #059669 100%);
          animation: pharmaEnter .65s ease both;
        }
        .pharma-stat, .pharma-panel, .pharma-count {
          box-shadow: 0 5px 22px rgba(15, 23, 42, .035);
          transition: transform .28s ease, box-shadow .28s ease, border-color .28s ease;
          animation: pharmaEnter .55s ease both;
        }
        .pharma-stat:hover, .pharma-panel:hover, .pharma-count:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 30px rgba(22, 101, 52, .08);
          border-color: #A7F3D0;
        }
        .pharma-stat:nth-child(2) { animation-delay: .07s; }
        .pharma-stat:nth-child(3) { animation-delay: .14s; }
        .pharma-stat:nth-child(4) { animation-delay: .21s; }
        .stat-progress { width: 0; animation: progressGrow 1.1s .25s ease forwards; }
        .chart-line { stroke-dasharray: 1200; stroke-dashoffset: 1200; animation: drawLine 1.6s ease forwards; }
        .chart-area { opacity: 0; animation: areaFade .8s .45s ease forwards; }
        .chart-point { animation: pointPop .35s ease both; }
        .breakdown-item { animation: pharmaEnter .5s ease both; }
        .breakdown-bar { transform-origin: left; transform: scaleX(0); animation: barGrow .9s .2s ease forwards; }
        .pharma-action { transition: transform .25s ease, box-shadow .25s ease, background .25s ease; }
        .pharma-action:hover { transform: translateY(-4px); box-shadow: 0 12px 24px rgba(22, 101, 52, .12); }
        .pharma-modal { animation: modalIn .25s ease both; }
        @keyframes pharmaEnter {
          from { opacity: 0; transform: translateY(13px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes progressGrow { to { width: 72%; } }
        @keyframes drawLine { to { stroke-dashoffset: 0; } }
        @keyframes areaFade { to { opacity: 1; } }
        @keyframes pointPop { from { opacity: 0; r: 0; } to { opacity: 1; } }
        @keyframes barGrow { to { transform: scaleX(1); } }
        @keyframes modalIn { from { opacity: 0; transform: translateY(12px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @media (max-width: 640px) {
          .pharma-dashboard { padding: 9px; }
          .pharma-hero { border-radius: 18px; }
          .pharma-chart { min-width: 520px; }
          .pharma-chart-wrap { overflow-x: auto; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pharma-dashboard *, .pharma-dashboard *::before, .pharma-dashboard *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <div className="pharma-hero relative mb-5 overflow-hidden rounded-3xl p-5 text-white shadow-lg shadow-emerald-900/10 sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-12 h-48 w-48 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute bottom-[-75px] right-[25%] h-40 w-40 rounded-full bg-emerald-300/10 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <Activity size={17} />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[.22em] text-emerald-100">
                Pharmacy Management
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Business Overview
            </h1>
            <p className="mt-2 max-w-lg text-xs leading-6 text-emerald-50/80 sm:text-sm">
              Your pharmacy at a glance. Monitor sales, stock, purchases and
              business performance.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-emerald-50">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_#A7F3D0]" />
              Dashboard overview
              <span className="text-white/40">•</span>
              {selectedDateLabel}
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <NavLink
              to="/reports"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-white no-underline transition hover:bg-white/20"
            >
              <ClipboardList size={16} />
              View Reports
            </NavLink>
            <NavLink
              to="/sales-invoices"
              className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-emerald-800 no-underline shadow-lg shadow-emerald-950/10 transition hover:-translate-y-0.5 hover:bg-emerald-50"
            >
              <Plus size={17} />
              Create New Sale
            </NavLink>
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-5 w-1 rounded-full bg-emerald-600" />
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
              Financial Snapshot
            </h2>
          </div>
          <p className="mt-1 pl-3 text-[11px] text-slate-500">
            {dateRange.startDate || "All available dates"}
            {dateRange.endDate && ` — ${dateRange.endDate}`}
          </p>
        </div>

        <button
          onClick={handleOpenDateModal}
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-white px-4 py-3 text-xs font-bold text-slate-700 shadow-sm transition hover:border-emerald-400 hover:text-emerald-700 sm:w-auto"
        >
          <span className="flex items-center gap-2">
            <CalendarDays size={16} className="text-emerald-600" />
            {selectedDateLabel}
          </span>
          <ChevronDown size={15} />
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {statsData.map((stat) => (
          <StatCard key={stat.title} {...stat} currency={currency} />
        ))}
      </div>

      <div className="mb-6 grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="pharma-panel min-w-0 overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-4 sm:p-5 xl:col-span-8">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ChartNoAxesCombined size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                    Business Performance
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Track your financial movement over time
                  </p>
                </div>
              </div>
            </div>

            <div className="flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto">
              {["daily", "weekly", "monthly"].map((type) => (
                <button
                  key={type}
                  onClick={() => setPerformanceType(type)}
                  className={`flex-1 rounded-lg px-3 py-2 text-[10px] font-bold capitalize transition sm:flex-none ${
                    performanceType === type
                      ? "bg-white text-emerald-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {isLoading && chartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-emerald-100 border-t-emerald-600" />
            </div>
          ) : chartData.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl bg-emerald-50/40">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
                <ChartNoAxesCombined size={23} />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-700">
                No performance data available
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try selecting another date period
              </p>
            </div>
          ) : (
            <div className="pharma-chart-wrap min-w-0 rounded-xl bg-[#FAFDFB] px-1 py-3 sm:px-3">
              <PerformanceChart data={chartData} currency={currency} />
            </div>
          )}
        </section>

        <section className="pharma-panel flex min-w-0 flex-col rounded-2xl border border-emerald-100/80 bg-white p-4 sm:p-5 xl:col-span-4">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <CircleDollarSign size={18} />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">
                  Financial Distribution
                </h4>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Period-wise transaction comparison
                </p>
              </div>
            </div>
          </div>

          {chartData.length ? (
            <FinancialBreakdown data={chartData} currency={currency} />
          ) : (
            <div className="flex flex-1 items-center justify-center rounded-xl bg-slate-50 py-12 text-xs text-slate-400">
              No financial data available
            </div>
          )}

          <div className="mt-auto border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Net revenue
                </p>
                <p
                  className={`mt-1 text-lg font-extrabold ${netRevenue >= 0 ? "text-emerald-700" : "text-rose-600"}`}
                >
                  {currency} {formatAmount(netRevenue)}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${netRevenue >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}
              >
                {netRevenue >= 0 ? (
                  <TrendingUp size={20} />
                ) : (
                  <TrendingDown size={20} />
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="mb-6">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-5 w-1 rounded-full bg-emerald-600" />
          <h2 className="text-base font-extrabold text-slate-900">
            Pharmacy Inventory
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {recordCount.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="pharma-count flex min-w-0 items-center gap-3 rounded-2xl border border-emerald-100/80 bg-white p-3 sm:p-4"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11"
                  style={{ background: item.bg, color: item.color }}
                >
                  <Icon size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-xl font-extrabold leading-tight text-slate-900 sm:text-2xl">
                    {item.value}
                  </p>
                  <p className="mt-1 truncate text-[10px] font-semibold text-slate-500 sm:text-xs">
                    {item.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
        <section className="pharma-panel min-w-0 overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-4 sm:p-5 xl:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ClipboardList size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
                    Recent Sales
                  </h3>
                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Your latest sales invoices
                  </p>
                </div>
              </div>
            </div>
            <NavLink
              to="/sales-invoices"
              className="shrink-0 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-bold text-emerald-700 no-underline transition hover:bg-emerald-100 sm:text-xs"
            >
              View All
            </NavLink>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <ShoppingCart size={22} />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-700">
                No sales invoices yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Your recent sales will appear here
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="whitespace-nowrap px-3 py-3">Invoice</th>
                      <th className="whitespace-nowrap px-3 py-3">Customer</th>
                      <th className="whitespace-nowrap px-3 py-3">Date</th>
                      <th className="whitespace-nowrap px-3 py-3">Amount</th>
                      <th className="whitespace-nowrap px-3 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {recentInvoices.map((invoice, index) => {
                      const status =
                        invoice.paymentStatus === "paid"
                          ? "Paid"
                          : invoice.paymentStatus === "partial"
                            ? "Partial"
                            : "Unpaid";

                      return (
                        <tr
                          key={invoice._id || invoice.invoiceNumber || index}
                          className="transition hover:bg-emerald-50/40"
                        >
                          <td className="whitespace-nowrap px-3 py-4 font-bold text-emerald-700">
                            {invoice.invoiceNumber || "—"}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 font-semibold text-slate-700">
                            {invoice.customer?.name ||
                              invoice.customerName ||
                              "Walk-in Customer"}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-slate-500">
                            {formatDate(
                              invoice.invoiceDate || invoice.createdAt,
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 font-bold text-slate-800">
                            {currency} {formatAmount(invoice.grandTotal)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-4">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                status === "Paid"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : status === "Partial"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-rose-50 text-rose-600"
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="space-y-2 md:hidden">
                {recentInvoices.map((invoice, index) => {
                  const status =
                    invoice.paymentStatus === "paid"
                      ? "Paid"
                      : invoice.paymentStatus === "partial"
                        ? "Partial"
                        : "Unpaid";

                  return (
                    <div
                      key={invoice._id || invoice.invoiceNumber || index}
                      className="rounded-xl border border-slate-100 bg-[#FCFEFD] p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-extrabold text-emerald-700">
                            {invoice.invoiceNumber || "Invoice"}
                          </p>
                          <p className="mt-1 truncate text-xs font-semibold text-slate-700">
                            {invoice.customer?.name ||
                              invoice.customerName ||
                              "Walk-in Customer"}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {formatDate(
                              invoice.invoiceDate || invoice.createdAt,
                            )}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-xs font-extrabold text-slate-900">
                            {currency} {formatAmount(invoice.grandTotal)}
                          </p>
                          <span
                            className={`mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-bold ${
                              status === "Paid"
                                ? "bg-emerald-50 text-emerald-700"
                                : status === "Partial"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-rose-50 text-rose-600"
                            }`}
                          >
                            {status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="mt-4 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
            Showing {recentInvoices.length} recent invoices
          </div>
        </section>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-4 xl:grid-cols-1">
          <section className="pharma-panel rounded-2xl border border-emerald-100/80 bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Account Balances
                </h3>
                <p className="mt-1 text-[10px] text-slate-400">
                  Outstanding money overview
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <ArrowLeftRight size={18} />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50/70 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600">
                    <ArrowDownLeft size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">
                      To Receive
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Customer receivables
                    </p>
                  </div>
                </div>
                <p className="shrink-0 text-xs font-extrabold text-emerald-700">
                  {currency} {formatAmount(totalReceivables)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl bg-amber-50/70 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-amber-600">
                    <ArrowUpRight size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">To Pay</p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      Supplier payables
                    </p>
                  </div>
                </div>
                <p className="shrink-0 text-xs font-extrabold text-amber-700">
                  {currency} {formatAmount(totalPayables)}
                </p>
              </div>
            </div>

            <p className="mt-3 text-[10px] leading-5 text-slate-400">
              Balances include opening balances and earlier activity.
            </p>
          </section>

          <section className="pharma-panel rounded-2xl border border-emerald-100/80 bg-white p-4 sm:p-5">
            <div className="mb-4">
              <h3 className="text-sm font-extrabold text-slate-900">
                Pharmacy Shortcuts
              </h3>
              <p className="mt-1 text-[10px] text-slate-400">
                Frequently used workspace actions
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  label: "Add Medicines",
                  path: "/products",
                  icon: Pill,
                  cardTheme:
                    "border-emerald-200/80 bg-emerald-50/60 hover:border-emerald-400 hover:bg-emerald-50",
                  iconTheme:
                    "bg-gradient-to-br from-emerald-500 to-emerald-700",
                },
                {
                  label: "Add Generic / Salts",
                  path: "/categories",
                  icon: FlaskConical,
                  cardTheme:
                    "border-cyan-200/80 bg-cyan-50/60 hover:border-cyan-400 hover:bg-cyan-50",
                  iconTheme: "bg-gradient-to-br from-cyan-500 to-teal-700",
                },
                {
                  label: "Distributors",
                  path: "/distributors",
                  icon: VanIcon,
                  cardTheme:
                    "border-blue-200/80 bg-blue-50/60 hover:border-blue-400 hover:bg-blue-50",
                  iconTheme: "bg-gradient-to-br from-blue-500 to-indigo-600",
                },
                {
                  label: "New Sale",
                  path: "/sales-invoices",
                  icon: ShoppingCart,
                  cardTheme:
                    "border-amber-200/80 bg-amber-50/60 hover:border-amber-400 hover:bg-amber-50",
                  iconTheme: "bg-gradient-to-br from-amber-500 to-orange-600",
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <NavLink
                    key={action.label}
                    to={action.path}
                    className={`pharma-action-card flex min-w-0 flex-col items-center justify-center rounded-xl border px-2 py-4 text-center ${action.cardTheme}`}
                  >
                    <span
                      className={`pharma-action-icon flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm ${action.iconTheme}`}
                    >
                      <Icon size={19} />
                    </span>
                    <span className="pharma-action-label mt-2.5 text-[11px] font-bold text-slate-700 sm:text-xs">
                      {action.label}
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {showDateModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5"
          onClick={() => setShowDateModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="date-modal-title"
            className="pharma-modal w-full max-w-md overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-emerald-50 bg-[#F4FBF7] px-5 py-4 sm:px-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <CalendarDays size={18} />
                  </div>
                  <h3
                    id="date-modal-title"
                    className="text-sm font-extrabold text-slate-900"
                  >
                    Select Date Period
                  </h3>
                </div>
                <p className="mt-2 text-[10px] text-slate-500">
                  Filter your pharmacy business reports
                </p>
              </div>
              <button
                onClick={() => setShowDateModal(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700"
                aria-label="Close date filter"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Reporting Period
              </label>
              <div className="relative">
                <select
                  value={draftPeriod}
                  onChange={(e) => setDraftPeriod(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-xs font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                >
                  {dateOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-3.5 text-slate-400"
                  size={16}
                />
              </div>

              {draftPeriod === "custom" && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-[10px] font-bold text-slate-500">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={customStart}
                      max={customEnd || dateToString(new Date())}
                      onChange={(e) => setCustomStart(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-3 text-xs outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-[10px] font-bold text-slate-500">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={customEnd}
                      min={customStart || undefined}
                      max={dateToString(new Date())}
                      onChange={(e) => setCustomEnd(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-3 text-xs outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
                    />
                  </div>
                </div>
              )}

              {draftPeriod === "all" && (
                <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-[11px] leading-5 text-emerald-800">
                  All available business records will be included in this
                  overview.
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                onClick={() => setShowDateModal(false)}
                className="rounded-xl bg-slate-100 px-5 py-3 text-xs font-bold text-slate-600 transition hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                disabled={
                  draftPeriod === "custom" &&
                  (!customStart || !customEnd || customStart > customEnd)
                }
                onClick={handleApplyDate}
                className="rounded-xl bg-emerald-700 px-5 py-3 text-xs font-extrabold text-white shadow-md shadow-emerald-900/10 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Apply Date Filter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
