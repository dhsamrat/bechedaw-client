
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  Ban,
  CheckCircle,
  CircleDollarSign,
  ClipboardList,
  Folder,
  LayoutDashboard,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2,
  Users,
  XCircle,
  Star,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Row = {
  _id: string;
  id?: string;
  name?: string;
  title?: string;
  email?: string;
  role?: string;
  sellerStatus?: string;
  status?: string;
  isBlocked?: boolean;
  isActive?: boolean;
  category?: string;
 productName?: string;
  amount?: number;
  totalPrice?: number;
  price?: number;
  paymentStatus?: string;
  transactionId?: string;
  stripeSessionId?: string;
  paymentIntentId?: string;
  createdAt?: string;
  description?: string;
  rating?: number;
  comment?: string;
  buyerName?: string;
  productImage?: string;
  productId?: string;
  buyerId?: string;
  sellerId?: string;
  orderId?: string;
};

type Stats = {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalProducts: number;
  pendingProducts: number;
  approvedProducts: number;
  pendingSellers: number;
  totalOrders: number;
  paidOrders: number;
  blockedUsers: number;
  totalRevenue: number;
};

type AnalyticsPoint = {
  month: string;
  value: number;
};

type Analytics = {
  monthlyRevenue: AnalyticsPoint[];
  monthlyPaidOrders: AnalyticsPoint[];
  monthlyOrders: AnalyticsPoint[];
  productStatuses: {
    status: string;
    count: number;
  }[];
  popularCategories: {
    category: string;
    listings: number;
  }[];
  sellerApplications: {
    statuses: {
      status: string;
      count: number;
    }[];
    monthly: AnalyticsPoint[];
  };
  sellerRevenue: {
    sellerId: string;
    sellerName: string;
    revenue: number;
    totalOrders: number;
  }[];
};

type Tab =
  | "overview"
  | "users"
  | "sellers"
  | "products"
  | "categories"
  | "orders"
  | "transactions"
  | "reviews";

const emptyStats: Stats = {
  totalUsers: 0,
  totalSellers: 0,
  totalBuyers: 0,
  totalProducts: 0,
  pendingProducts: 0,
  approvedProducts: 0,
  pendingSellers: 0,
  totalOrders: 0,
  paidOrders: 0,
  blockedUsers: 0,
  totalRevenue: 0,
};

const emptyAnalytics: Analytics = {
  monthlyRevenue: [],
  monthlyPaidOrders: [],
  monthlyOrders: [],
  productStatuses: [],
  popularCategories: [],
  sellerApplications: {
    statuses: [],
    monthly: [],
  },
  sellerRevenue: [],
};

const tabs: {
  id: Tab;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "sellers", label: "Sellers", icon: Store },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Folder },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "transactions", label: "Transactions", icon: CircleDollarSign },
  { id: "reviews", label: "Reviews", icon: Star },
];

function getRows(result: unknown): Row[] {
  if (!result || typeof result !== "object") return [];

  const response = result as Record<string, unknown>;

  const value =
    response.data ??
    response.users ??
    response.products ??
    response.sellers ??
    response.orders ??
    response.categories ??
    response.transactions ??
    response.reviews;

  if (Array.isArray(value)) return value as Row[];

  if (value && typeof value === "object") {
    const nested = value as Record<string, unknown>;

    if (Array.isArray(nested.items)) return nested.items as Row[];
    if (Array.isArray(nested.results)) return nested.results as Row[];
    if (Array.isArray(nested.reviews)) return nested.reviews as Row[];
    if (Array.isArray(nested.transactions))
      return nested.transactions as Row[];
  }

  return [];
}

function formatMoney(value?: number) {
  return `৳${(value || 0).toLocaleString("en-BD")}`;
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ value }: { value?: string }) {
  const status = value || "unknown";
  const normalized = status.toLowerCase();

  const styles: Record<string, string> = {
    approved: "bg-emerald-50 text-emerald-700",
    active: "bg-emerald-50 text-emerald-700",
    paid: "bg-emerald-50 text-emerald-700",
    delivered: "bg-emerald-50 text-emerald-700",
    confirmed: "bg-blue-50 text-blue-700",
    shipped: "bg-blue-50 text-blue-700",
    pending: "bg-amber-50 text-amber-700",
    rejected: "bg-red-50 text-red-700",
    cancelled: "bg-red-50 text-red-700",
    suspended: "bg-red-50 text-red-700",
    failed: "bg-red-50 text-red-700",
    blocked: "bg-red-50 text-red-700",
    not_applied: "bg-slate-100 text-slate-600",
    refunded: "bg-purple-50 text-purple-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
        styles[normalized] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function SectionHeader({
  title,
  description,
  count,
}: {
  title: string;
  description: string;
  count: number;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
        {count} Records
      </span>
    </div>
  );
}

function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative max-w-md">
      <Search
        size={17}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search records..."
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
      />
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-32 flex-col items-center justify-center gap-2 p-6 text-center text-slate-400">
      <ClipboardList size={28} />
      <p className="text-sm">{message}</p>
    </div>
  );
}

function AnalyticsBarChart({
  title,
  items,
  money = false,
}: {
  title: string;
  items: { label: string; value: number }[];
  money?: boolean;
}) {
  const maxValue = Math.max(...items.map((item) => item.value), 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="mb-5 font-bold text-slate-900">{title}</h3>

      {items.length === 0 ? (
        <EmptyState message="Analytics data is not available yet." />
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => {
            const percentage =
              maxValue > 0
                ? Math.max(
                    (item.value / maxValue) * 100,
                    item.value > 0 ? 2 : 0,
                  )
                : 0;

            return (
              <div key={`${item.label}-${index}`}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-slate-600">
                    {item.label}
                  </span>

                  <strong className="shrink-0 text-slate-900">
                    {money
                      ? formatMoney(item.value)
                      : item.value.toLocaleString()}
                  </strong>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const currentUser = session?.user as
    | { id: string; role?: string }
    | undefined;

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [analytics, setAnalytics] =
    useState<Analytics>(emptyAnalytics);

  const [users, setUsers] = useState<Row[]>([]);
  const [sellers, setSellers] = useState<Row[]>([]);
  const [products, setProducts] = useState<Row[]>([]);
  const [categories, setCategories] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [transactions, setTransactions] = useState<Row[]>([]);
  const [reviews, setReviews] = useState<Row[]>([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [categoryName, setCategoryName] = useState("");

  const apiRequest = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });

      const result: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          result &&
          typeof result === "object" &&
          "message" in result &&
          typeof result.message === "string"
            ? result.message
            : "Request failed. Please try again.";

        throw new Error(message);
      }

      return result;
    },
    [],
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    const tasks = [
      {
        path: "/api/admin/stats",
        action: (result: unknown) => {
          if (
            result &&
            typeof result === "object" &&
            "data" in result &&
            result.data &&
            typeof result.data === "object"
          ) {
            setStats({
              ...emptyStats,
              ...(result.data as Partial<Stats>),
            });
          }
        },
      },
      {
        path: "/api/admin/analytics",
        action: (result: unknown) => {
          if (
            result &&
            typeof result === "object" &&
            "data" in result &&
            result.data &&
            typeof result.data === "object"
          ) {
            const data = result.data as Partial<Analytics>;

            setAnalytics({
              ...emptyAnalytics,
              ...data,
              sellerApplications: {
                ...emptyAnalytics.sellerApplications,
                ...(data.sellerApplications || {}),
              },
            });
          }
        },
      },
      {
        path: "/api/admin/users?page=1&limit=100",
        action: (result: unknown) => setUsers(getRows(result)),
      },
      {
        path: "/api/admin/sellers",
        action: (result: unknown) => setSellers(getRows(result)),
      },
      {
        path: "/api/admin/products",
        action: (result: unknown) => setProducts(getRows(result)),
      },
      {
        path: "/api/admin/categories",
        action: (result: unknown) => setCategories(getRows(result)),
      },
      {
        path: "/api/admin/orders",
        action: (result: unknown) => setOrders(getRows(result)),
      },
      {
        path: "/api/admin/transactions?page=1&limit=100",
        action: (result: unknown) => setTransactions(getRows(result)),
      },
      {
        path: "/api/reviews/admin/all",
        action: (result: unknown) => setReviews(getRows(result)),
      },
    ];

    const results = await Promise.allSettled(
      tasks.map(async (task) => {
        const result = await apiRequest(task.path);
        task.action(result);
      }),
    );

    const failed = results.filter(
      (result) => result.status === "rejected",
    );

    if (failed.length > 0) {
      const firstFailure = failed[0];

      setError(
        firstFailure.status === "rejected"
          ? firstFailure.reason instanceof Error
            ? firstFailure.reason.message
            : "Some dashboard information could not be loaded."
          : "",
      );
    }

    setLoading(false);
  }, [apiRequest]);

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (currentUser?.role !== "admin") {
      router.replace("/");
      return;
    }

    const timer = window.setTimeout(() => {
      void loadDashboard();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [
    sessionLoading,
    session,
    currentUser?.role,
    router,
    loadDashboard,
  ]);

  const performAction = async (
    path: string,
    method: string,
    body?: Record<string, unknown>,
  ) => {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await apiRequest(path, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });

      setNotice("Operation completed successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  const updateSeller = (id: string, status: string) =>
    performAction(`/api/admin/sellers/${id}/status`, "PATCH", {
      status,
    });

  const updateProduct = (id: string, status: string) =>
    performAction(`/api/admin/products/${id}/status`, "PATCH", {
      status,
    });

  const updateUserRole = (id: string, role: string) =>
    performAction(`/api/admin/users/${id}/role`, "PATCH", {
      role,
    });

  const toggleBlock = (user: Row) =>
    performAction(`/api/admin/users/${user._id}/block`, "PATCH", {
      isBlocked: !user.isBlocked,
    });

  const updateOrder = (id: string, status: string) =>
    performAction(`/api/admin/orders/${id}/status`, "PATCH", {
      status,
    });

  const deleteReview = (review: Row) => {
    if (!review._id) {
      setError("Review ID is missing.");
      return;
    }

    if (
      !window.confirm(
        "Are you sure you want to permanently delete this review?",
      )
    ) {
      return;
    }

    void performAction(`/api/reviews/admin/${review._id}`, "DELETE");
  };

  const addCategory = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const name = categoryName.trim();
    if (!name) return;

    await performAction("/api/admin/categories", "POST", { name });
    setCategoryName("");
  };

  const deleteCategory = (category: Row) => {
    if (category._id.startsWith("legacy-")) {
      setError("Existing product categories cannot be deleted here.");
      return;
    }

    if (!window.confirm(`Delete category "${category.name}"?`)) {
      return;
    }

    void performAction(
      `/api/admin/categories/${category._id}`,
      "DELETE",
    );
  };

  const query = search.toLowerCase().trim();

  const filteredUsers = users.filter(
    (user) =>
      (user.name || "").toLowerCase().includes(query) ||
      (user.email || "").toLowerCase().includes(query) ||
      (user.role || "").toLowerCase().includes(query),
  );

  const filteredSellers = sellers.filter(
    (seller) =>
      (seller.name || "").toLowerCase().includes(query) ||
      (seller.email || "").toLowerCase().includes(query),
  );

  const filteredProducts = products.filter(
    (product) =>
      (product.name || "").toLowerCase().includes(query) ||
      (product.title || "").toLowerCase().includes(query) ||
      (product.category || "").toLowerCase().includes(query),
  );

  const filteredOrders = orders.filter(
    (order) =>
      (order.productName || "").toLowerCase().includes(query) ||
      order._id.toLowerCase().includes(query),
  );

  const filteredReviews = reviews.filter(
    (review) =>
      (review.productName || "").toLowerCase().includes(query) ||
      (review.buyerName || "").toLowerCase().includes(query) ||
      (review.comment || "").toLowerCase().includes(query) ||
      (review.orderId || "").toLowerCase().includes(query),
  );

  if (
    sessionLoading ||
    !session?.user ||
    currentUser?.role !== "admin"
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Sellers",
      value: stats.totalSellers,
      icon: Store,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Total Buyers",
      value: stats.totalBuyers,
      icon: Users,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Paid Orders",
      value: stats.paidOrders,
      icon: CheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending Sellers",
      value: stats.pendingSellers,
      icon: Store,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Blocked Users",
      value: stats.blockedUsers,
      icon: Ban,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <ShieldCheck size={17} />
              Bechedaw Administration
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your marketplace from one place.
            </p>
          </div>

          <button
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Data
          </button>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-auto"
              aria-label="Close error"
            >
              <XCircle size={18} />
            </button>
          </div>
        )}

        {notice && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle size={18} />
            {notice}
            <button
              onClick={() => setNotice("")}
              className="ml-auto"
              aria-label="Close notification"
            >
              <XCircle size={18} />
            </button>
          </div>
        )}

        <div className="mb-7 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex min-w-max gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearch("");
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    activeTab === tab.id
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* OVERVIEW AND ANALYTICS */}
        {activeTab === "overview" && (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Marketplace Overview
                </h2>
                <p className="text-sm text-slate-500">
                  Live marketplace statistics and business analytics
                </p>
              </div>

              {loading && (
                <Loader2 className="animate-spin text-emerald-600" />
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {statCards.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          {stat.label}
                        </p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">
                          {stat.value.toLocaleString()}
                        </p>
                      </div>

                      <div className={`rounded-xl p-3 ${stat.color}`}>
                        <Icon size={22} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <AnalyticsBarChart
                title="Monthly Revenue (Last 6 Months)"
                items={analytics.monthlyRevenue.map((item) => ({
                  label: item.month,
                  value: item.value,
                }))}
                money
              />

              <AnalyticsBarChart
                title="Monthly Orders (Last 6 Months)"
                items={analytics.monthlyOrders.map((item) => ({
                  label: item.month,
                  value: item.value,
                }))}
              />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <AnalyticsBarChart
                title="Product Status Distribution"
                items={analytics.productStatuses.map((item) => ({
                  label: item.status,
                  value: item.count,
                }))}
              />

              <AnalyticsBarChart
                title="Popular Categories (Active Listings)"
                items={analytics.popularCategories.map((item) => ({
                  label: item.category,
                  value: item.listings,
                }))}
              />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <AnalyticsBarChart
                title="Seller Application Status"
                items={analytics.sellerApplications.statuses.map(
                  (item) => ({
                    label: item.status,
                    value: item.count,
                  }),
                )}
              />

              <AnalyticsBarChart
                title="Monthly Seller Applications"
                items={analytics.sellerApplications.monthly.map(
                  (item) => ({
                    label: item.month,
                    value: item.value,
                  }),
                )}
              />
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Top Sellers by Revenue
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Based on paid, non-cancelled and non-refunded orders
                  </p>
                </div>

                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                  Top 10 Sellers
                </span>
              </div>

              {analytics.sellerRevenue.length === 0 ? (
                <EmptyState message="No seller revenue data available yet." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-125 text-left text-sm">
                    <thead className="border-b border-slate-100 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="py-3 pr-4">Seller</th>
                        <th className="py-3 pr-4">Paid Orders</th>
                        <th className="py-3 text-right">Revenue</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {analytics.sellerRevenue.map((seller, index) => (
                        <tr key={seller.sellerId}>
                          <td className="py-4 pr-4">
                            <div className="flex items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                                {index + 1}
                              </span>

                              <span className="font-semibold text-slate-800">
                                {seller.sellerName}
                              </span>
                            </div>
                          </td>

                          <td className="py-4 pr-4 text-slate-600">
                            {seller.totalOrders}
                          </td>

                          <td className="py-4 text-right font-bold text-emerald-700">
                            {formatMoney(seller.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                  <CircleDollarSign size={18} className="text-emerald-600" />
                  Total Marketplace Revenue
                </div>

                <p className="mt-3 text-3xl font-bold text-emerald-600">
                  {formatMoney(stats.totalRevenue)}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Total revenue from paid payment records
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                  <Activity size={18} className="text-blue-600" />
                  Paid Orders
                </div>

                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {stats.paidOrders.toLocaleString()}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Successfully paid marketplace orders
                </p>
              </div>
            </div>
          </>
        )}

        {/* USERS */}
        {activeTab === "users" && (
          <section>
            <SectionHeader
              title="User Management"
              description="Search users, change roles and manage account access."
              count={users.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-187.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Account</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {user.name || "Unnamed User"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {user.email || "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={user.role || "user"}
                          disabled={
                            saving || user._id === currentUser?.id
                          }
                          onChange={(event) =>
                            void updateUserRole(
                              user._id,
                              event.target.value,
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm"
                        >
                          <option value="user">User</option>
                          <option value="seller">Seller</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          value={user.isBlocked ? "blocked" : "active"}
                        />
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          disabled={
                            saving || user._id === currentUser?.id
                          }
                          onClick={() => void toggleBlock(user)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-40 ${
                            user.isBlocked
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                        >
                          {user.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <EmptyState message="No users found." />
              )}
            </div>
          </section>
        )}

        {/* SELLERS */}
        {activeTab === "sellers" && (
          <section>
            <SectionHeader
              title="Seller Management"
              description="Review seller applications and manage seller accounts."
              count={sellers.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {filteredSellers.map((seller) => (
                <div
                  key={seller._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {seller.name || "Seller"}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {seller.email}
                      </p>
                    </div>

                    <StatusBadge
                      value={seller.sellerStatus || seller.status}
                    />
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Joined: {formatDate(seller.createdAt)}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      disabled={saving}
                      onClick={() =>
                        void updateSeller(seller._id, "approved")
                      }
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Approve
                    </button>

                    <button
                      disabled={saving}
                      onClick={() =>
                        void updateSeller(seller._id, "rejected")
                      }
                      className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      Reject
                    </button>

                    <button
                      disabled={saving}
                      onClick={() =>
                        void updateSeller(seller._id, "suspended")
                      }
                      className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                    >
                      Suspend
                    </button>
                  </div>
                </div>
              ))}

              {filteredSellers.length === 0 && (
                <EmptyState message="No sellers found." />
              )}
            </div>
          </section>
        )}

        {/* PRODUCTS */}
        {activeTab === "products" && (
          <section>
            <SectionHeader
              title="Product Management"
              description="Approve or reject marketplace product listings."
              count={products.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-187.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((product) => (
                    <tr key={product._id}>
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {product.name || product.title || "Product"}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {product.category || "—"}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {formatMoney(product.price)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={product.status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            disabled={saving}
                            onClick={() =>
                              void updateProduct(product._id, "approved")
                            }
                            className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            Approve
                          </button>

                          <button
                            disabled={saving}
                            onClick={() =>
                              void updateProduct(product._id, "rejected")
                            }
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <EmptyState message="No products found." />
              )}
            </div>
          </section>
        )}

        {/* CATEGORIES */}
        {activeTab === "categories" && (
          <section>
            <SectionHeader
              title="Category Management"
              description="Create and manage marketplace product categories."
              count={categories.length}
            />

            <form
              onSubmit={addCategory}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row"
            >
              <input
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="Enter new category name"
                required
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />

              <button
                type="submit"
                disabled={saving || !categoryName.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Plus size={17} />
                Add Category
              </button>
            </form>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <div
                  key={category._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {category.name || "Unnamed Category"}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {category._id.startsWith("legacy-")
                        ? "Existing product category"
                        : "Managed category"}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteCategory(category)}
                    disabled={
                      saving || category._id.startsWith("legacy-")
                    }
                    title="Delete category"
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}

              {categories.length === 0 && (
                <EmptyState message="No categories found." />
              )}
            </div>
          </section>
        )}

        {/* ORDERS */}
        {activeTab === "orders" && (
          <section>
            <SectionHeader
              title="Order Management"
              description="Monitor marketplace orders and update order status."
              count={orders.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Order ID</th>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Order Status</th>
                    <th className="px-5 py-4">Update Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">
                        {order._id.slice(-8)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {order.productName || "Product"}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {formatMoney(order.totalPrice)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={order.paymentStatus} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={order.status} />
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={order.status || "confirmed"}
                          disabled={saving}
                          onChange={(event) =>
                            void updateOrder(
                              order._id,
                              event.target.value,
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredOrders.length === 0 && (
                <EmptyState message="No orders found." />
              )}
            </div>
          </section>
        )}

        {/* TRANSACTIONS */}
        {activeTab === "transactions" && (
          <section>
            <SectionHeader
              title="Payment Transactions"
              description="Review payment records received from Stripe."
              count={transactions.length}
            />

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-187.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Payment Reference</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {transactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">
                        {transaction._id.slice(-8)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {formatMoney(transaction.amount)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={transaction.status} />
                      </td>

                      <td className="max-w-62.5 truncate px-5 py-4 font-mono text-xs text-slate-500">
                        {transaction.transactionId ||
                          transaction.paymentIntentId ||
                          transaction.stripeSessionId ||
                          "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(transaction.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {transactions.length === 0 && (
                <EmptyState message="No transactions found." />
              )}
            </div>
          </section>
        )}

        {/* REVIEWS */}
        {activeTab === "reviews" && (
          <section>
            <SectionHeader
              title="Review Management"
              description="Monitor customer feedback and manage product reviews."
              count={reviews.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 space-y-4">
              {filteredReviews.map((review) => (
                <div
                  key={review._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">
                          {review.productName || "Product Review"}
                        </h3>

                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          {review.rating || 0}/5 Rating
                        </span>
                      </div>

                      <div
                        className="mt-2 flex items-center gap-1"
                        aria-label={`${review.rating || 0} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={17}
                            className={
                              star <= (review.rating || 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }
                          />
                        ))}
                      </div>

                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                        {review.comment || "No written comment."}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
                        <span>
                          Buyer: {review.buyerName || "Unknown Buyer"}
                        </span>

                        <span>
                          Submitted: {formatDate(review.createdAt)}
                        </span>

                        {review.orderId && (
                          <span>
                            Order: {review.orderId.slice(-8)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => deleteReview(review)}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                      Delete Review
                    </button>
                  </div>
                </div>
              ))}

              {filteredReviews.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white">
                  <EmptyState message="No reviews found." />
                </div>
              )}
            </div>
          </section>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5 text-xs text-slate-400">
          <span>Bechedaw Admin Panel</span>
          <span>Marketplace Management</span>
        </div>
      </div>
    </main>
  );
}
