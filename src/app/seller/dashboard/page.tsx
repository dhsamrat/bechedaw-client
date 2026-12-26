
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  XCircle,
  UserRound,
  ShoppingCart,
  Pencil,
  Trash2,
  Power,
  Truck,
  RefreshCw,
  MapPin,
  Phone,
  Plus,
  Clock,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface SellerProduct {
  _id: string;
  name: string;
  price: number;
  oldPrice: number;
  category: string;
  condition: string;
  location: string;
  image: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  isActive: boolean;
  createdAt?: string;
}

interface SellerOrder {
  _id: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: string;
  sellerStatus?: "pending" | "accepted" | "rejected";
  paymentStatus: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
  };
  createdAt: string;
  refundStatus?: string;
}

interface SellerStats {
  totalOrders: number;
  pendingOrders: number;
  acceptedOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  totalEarnings: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const initialStats: SellerStats = {
  totalOrders: 0,
  pendingOrders: 0,
  acceptedOrders: 0,
  shippedOrders: 0,
  deliveredOrders: 0,
  totalEarnings: 0,
};

const formatMoney = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date?: string) =>
  date
    ? new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "N/A";

export default function SellerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [stats, setStats] = useState<SellerStats>(initialStats);

  const [productsLoading, setProductsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Authentication and role check
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "seller") {
      router.replace("/");
    }
  }, [isPending, user, router]);

  // Fetch seller products
  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/products/my-products`,
        {
          credentials: "include",
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load products.");
      }

      setProductsError("");
      setProducts(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      setProductsError(
        error instanceof Error ? error.message : "Unable to load products.",
      );
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // Fetch seller orders and statistics
  const fetchOrders = useCallback(async () => {
    try {
      const [ordersResponse, statsResponse] = await Promise.all([
        fetch(`${API_URL}/api/orders/seller/orders`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/orders/seller/stats`, {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const [ordersResult, statsResult] = await Promise.all([
        ordersResponse.json(),
        statsResponse.json(),
      ]);

      if (!ordersResponse.ok || !ordersResult.success) {
        throw new Error(
          ordersResult.message || "Failed to load seller orders.",
        );
      }

      if (!statsResponse.ok || !statsResult.success) {
        throw new Error(
          statsResult.message || "Failed to load seller statistics.",
        );
      }

      setOrdersError("");
      setOrders(Array.isArray(ordersResult.data) ? ordersResult.data : []);
      setStats({
        ...initialStats,
        ...(statsResult.data || {}),
      });
    } catch (error) {
      setOrdersError(
        error instanceof Error ? error.message : "Unable to load orders.",
      );
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  // Load data after the seller is approved.
  // setState is not called synchronously in the effect.
  useEffect(() => {
    if (isPending || !user || user.role !== "seller") return;
    if (user.sellerStatus !== "approved") return;

    let cancelled = false;

    const loadDashboard = async () => {
      await Promise.all([fetchProducts(), fetchOrders()]);
      if (cancelled) return;
    };

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [isPending, user, fetchProducts, fetchOrders]);

  // Delete product
  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      setActionLoading(productId);

      const response = await fetch(
        `${API_URL}/api/products/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete product.");
      }

      setProducts((previous) =>
        previous.filter((product) => product._id !== productId),
      );

      window.alert("Product deleted successfully.");
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Activate / deactivate product
  const handleToggleAvailability = async (product: SellerProduct) => {
    try {
      setActionLoading(product._id);

      const response = await fetch(
        `${API_URL}/api/products/${product._id}/availability`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isActive: !product.isActive,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update product availability.",
        );
      }

      setProducts((previous) =>
        previous.map((item) =>
          item._id === product._id
            ? { ...item, isActive: !item.isActive }
            : item,
        ),
      );
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Accept / reject / ship seller order
  const handleOrderAction = async (
    order: SellerOrder,
    action: "accept" | "reject" | "ship",
  ) => {
    const messages = {
      accept: "Accept this paid order?",
      reject:
        "Reject this order? The backend will process the Stripe refund.",
      ship: "Mark this order as shipped?",
    };

    if (!window.confirm(messages[action])) return;

    try {
      setActionLoading(order._id);

      const response = await fetch(
        `${API_URL}/api/orders/seller/orders/${order._id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update order.");
      }

      window.alert(result.message || "Order updated successfully.");
      await fetchOrders();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (isPending || !user || user.role !== "seller") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your seller dashboard...
          </p>
        </div>
      </main>
    );
  }

  const sellerStatus = user.sellerStatus || "pending";

  const statusInfo = {
    approved: {
      label: "Approved",
      description: "Your seller account is approved. You can start selling.",
      icon: CheckCircle,
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    rejected: {
      label: "Rejected",
      description:
        "Your seller application was rejected. Please contact support.",
      icon: XCircle,
      color: "bg-red-50 text-red-700 border-red-200",
    },
    pending: {
      label: "Pending Approval",
      description:
        "Your seller application is waiting for admin approval.",
      icon: Clock,
      color: "bg-amber-50 text-amber-700 border-amber-200",
    },
  };

  const currentStatus =
    statusInfo[sellerStatus as keyof typeof statusInfo] || statusInfo.pending;

  const StatusIcon = currentStatus.icon;

  const activeProducts = products.filter(
    (product) => product.status === "approved" && product.isActive,
  ).length;

  const dashboardStats = [
    {
      title: "Total Products",
      value: String(products.length),
      description: "Products you have listed",
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Listings",
      value: String(activeProducts),
      description: "Currently available products",
      icon: Store,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Total Orders",
      value: String(stats.totalOrders),
      description: "Orders received from buyers",
      icon: ShoppingBag,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Total Earnings",
      value: formatMoney(stats.totalEarnings),
      description: "Paid orders excluding refunds",
      icon: DollarSign,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  const getProductStatus = (product: SellerProduct) => {
    if (product.status === "pending") {
      return {
        label: "Pending Approval",
        className: "bg-amber-50 text-amber-700",
      };
    }

    if (product.status === "rejected") {
      return {
        label: "Rejected",
        className: "bg-red-50 text-red-700",
      };
    }

    if (product.status === "approved" && !product.isActive) {
      return {
        label: "Inactive",
        className: "bg-slate-100 text-slate-600",
      };
    }

    return {
      label: "Approved & Active",
      className: "bg-emerald-50 text-emerald-700",
    };
  };

  const getOrderStatus = (order: SellerOrder) => {
    if (
      order.paymentStatus === "refunded" ||
      order.sellerStatus === "rejected"
    ) {
      return {
        label: "Refunded / Rejected",
        className: "bg-red-50 text-red-700",
      };
    }

    if (order.paymentStatus !== "paid") {
      return {
        label: `Payment ${order.paymentStatus}`,
        className: "bg-amber-50 text-amber-700",
      };
    }

    if (order.status === "delivered") {
      return {
        label: "Delivered",
        className: "bg-emerald-50 text-emerald-700",
      };
    }

    if (order.status === "shipped") {
      return {
        label: "Shipped",
        className: "bg-blue-50 text-blue-700",
      };
    }

    if (order.sellerStatus === "accepted") {
      return {
        label: "Accepted",
        className: "bg-indigo-50 text-indigo-700",
      };
    }

    return {
      label: "Awaiting Your Response",
      className: "bg-amber-50 text-amber-700",
    };
  };

  return (
    <main
      id="top"
      className="min-h-screen bg-slate-50"
    >
      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {/* Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-emerald-600">
              SELLER DASHBOARD
            </p>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Welcome back, {user.name?.split(" ")[0]}!
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your products, orders and business performance.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
          >
            <ShoppingBag size={18} />
            Visit Marketplace
          </Link>
        </section>

        {/* Seller Profile */}
        <section className="mb-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-2xl font-bold text-emerald-700">
              {user.name?.charAt(0).toUpperCase() || "S"}
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900">
                {user.name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{user.email}</p>
              <span className="mt-3 inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Seller Account
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <UserRound size={18} />
              Seller Profile
            </div>
          </div>
        </section>

        {/* Seller Approval Status */}
        <section className={`mb-10 rounded-2xl border p-5 ${currentStatus.color}`}>
          <div className="flex items-center gap-3">
            <StatusIcon size={25} />
            <div>
              <h2 className="font-bold">
                Seller Status: {currentStatus.label}
              </h2>
              <p className="mt-1 text-sm opacity-90">
                {currentStatus.description}
              </p>
            </div>
          </div>
        </section>

        {sellerStatus === "approved" && (
          <>
            {/* Overview */}
            <section className="mb-10">
              <div className="mb-5">
                <h2 className="text-xl font-bold text-slate-900">
                  Business Overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Track your marketplace performance.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {dashboardStats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                          <Icon size={23} />
                        </div>
                        <span className="text-2xl font-extrabold text-slate-900">
                          {stat.value}
                        </span>
                      </div>
                      <h3 className="mt-5 font-bold text-slate-800">
                        {stat.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Order Management */}
            <section
              id="orders"
              className="mb-10 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
            >
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Order Management
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review paid orders, accept or reject requests, and ship accepted orders.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fetchOrders}
                  disabled={ordersLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={ordersLoading ? "animate-spin" : ""}
                  />
                  Refresh Orders
                </button>
              </div>

              <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    label: "Pending",
                    value: stats.pendingOrders,
                    color: "text-amber-700 bg-amber-50",
                  },
                  {
                    label: "Accepted",
                    value: stats.acceptedOrders,
                    color: "text-indigo-700 bg-indigo-50",
                  },
                  {
                    label: "Shipped",
                    value: stats.shippedOrders,
                    color: "text-blue-700 bg-blue-50",
                  },
                  {
                    label: "Delivered",
                    value: stats.deliveredOrders,
                    color: "text-emerald-700 bg-emerald-50",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-xl p-4 ${item.color}`}
                  >
                    <p className="text-xs font-semibold">{item.label}</p>
                    <p className="mt-1 text-2xl font-extrabold">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {ordersLoading ? (
                <div className="py-12 text-center">
                  <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
                  <p className="mt-3 text-sm text-slate-500">
                    Loading orders...
                  </p>
                </div>
              ) : ordersError ? (
                <div className="rounded-xl bg-red-50 p-6 text-center">
                  <AlertCircle
                    size={30}
                    className="mx-auto text-red-500"
                  />
                  <p className="mt-3 font-semibold text-red-700">
                    Unable to load orders
                  </p>
                  <p className="mt-2 text-sm text-red-600">
                    {ordersError}
                  </p>
                  <button
                    onClick={fetchOrders}
                    className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Try Again
                  </button>
                </div>
              ) : orders.length === 0 ? (
                <div className="rounded-xl bg-slate-50 px-5 py-12 text-center">
                  <ShoppingBag
                    size={38}
                    className="mx-auto text-slate-400"
                  />
                  <h3 className="mt-4 font-bold text-slate-800">
                    No orders received yet
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    When a buyer purchases one of your products, the order will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {orders.map((order) => {
                    const sellerOrderStatus =
                      order.sellerStatus || "pending";

                    const status = getOrderStatus(order);
                    const busy = actionLoading === order._id;

                    const canProcess =
                      order.paymentStatus === "paid" &&
                      order.status === "confirmed" &&
                      sellerOrderStatus === "pending";

                    const canShip =
                      order.paymentStatus === "paid" &&
                      order.status === "confirmed" &&
                      sellerOrderStatus === "accepted";

                    return (
                      <article
                        key={order._id}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                      >
                        <div className="flex flex-col gap-4 p-4 sm:flex-row">
                          <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:w-28">
                            {order.productImage ? (
                              <Image
                                src={order.productImage}
                                alt={order.productName || "Product"}
                                fill
                                unoptimized
                                sizes="112px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <Package className="text-slate-400" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <h3 className="font-bold text-slate-900">
                                  {order.productName}
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                  Order ID: {order._id}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  Placed: {formatDate(order.createdAt)}
                                </p>
                              </div>

                              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>
                                {status.label}
                              </span>
                            </div>

                            <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                              <p>
                                Quantity: <strong>{order.quantity}</strong>
                              </p>
                              <p>
                                Unit price:{" "}
                                <strong>
                                  {formatMoney(order.unitPrice)}
                                </strong>
                              </p>
                              <p>
                                Total:{" "}
                                <strong className="text-emerald-700">
                                  {formatMoney(order.totalPrice)}
                                </strong>
                              </p>
                              <p>
                                Payment:{" "}
                                <strong>{order.paymentStatus}</strong>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Buyer and shipping information */}
                        <div className="border-t border-slate-100 bg-slate-50 p-4">
                          <h4 className="mb-3 text-sm font-bold text-slate-800">
                            Buyer & Shipping Information
                          </h4>

                          <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
                            <p className="flex items-start gap-2">
                              <UserRound
                                size={16}
                                className="mt-0.5 shrink-0 text-slate-400"
                              />
                              <span>
                                {order.shippingAddress?.fullName || "Buyer"}
                                <span className="block text-xs text-slate-400">
                                  Buyer ID: {order.buyerId}
                                </span>
                              </span>
                            </p>

                            <p className="flex items-start gap-2">
                              <Phone
                                size={16}
                                className="mt-0.5 shrink-0 text-slate-400"
                              />
                              {order.shippingAddress?.phone || "Not provided"}
                            </p>

                            <p className="flex items-start gap-2 sm:col-span-2">
                              <MapPin
                                size={16}
                                className="mt-0.5 shrink-0 text-slate-400"
                              />
                              {[
                                order.shippingAddress?.address,
                                order.shippingAddress?.city,
                              ]
                                .filter(Boolean)
                                .join(", ") || "Address not provided"}
                            </p>
                          </div>
                        </div>

                        {/* Order actions */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4">
                          <div className="text-xs text-slate-500">
                            Seller status:{" "}
                            <strong className="capitalize">
                              {sellerOrderStatus}
                            </strong>
                            {order.refundStatus && (
                              <span className="ml-2">
                                · Refund: {order.refundStatus}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {canProcess && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    handleOrderAction(order, "accept")
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  <CheckCircle size={15} />
                                  {busy ? "Processing..." : "Accept Order"}
                                </button>

                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() =>
                                    handleOrderAction(order, "reject")
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                  <XCircle size={15} />
                                  Reject & Refund
                                </button>
                              </>
                            )}

                            {canShip && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleOrderAction(order, "ship")
                                }
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                              >
                                <Truck size={15} />
                                {busy ? "Processing..." : "Mark as Shipped"}
                              </button>
                            )}

                            {order.status === "shipped" && (
                              <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-700">
                                <Truck size={15} />
                                Waiting for buyer delivery confirmation
                              </span>
                            )}

                            {order.status === "delivered" && (
                              <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
                                <CheckCircle size={15} />
                                Order Completed
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Products and Quick Actions */}
            <section className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      My Products
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage your marketplace listings.
                    </p>
                  </div>
                  <Package size={21} className="text-slate-400" />
                </div>

                <div className="mb-5">
                  <Link
                    href="/seller/dashboard/products/new"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <Plus size={17} />
                    Add New Product
                  </Link>
                </div>

                {productsLoading ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Loading products...
                  </p>
                ) : productsError ? (
                  <div className="rounded-xl bg-red-50 p-5 text-sm text-red-600">
                    {productsError}
                    <button
                      onClick={fetchProducts}
                      className="ml-3 font-bold underline"
                    >
                      Retry
                    </button>
                  </div>
                ) : products.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 px-5 py-10 text-center">
                    <Store
                      size={32}
                      className="mx-auto text-slate-400"
                    />
                    <h3 className="mt-3 font-bold text-slate-800">
                      No products listed yet
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      Add your first product to start selling.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {products.map((product) => {
                      const productStatus = getProductStatus(product);
                      const busy = actionLoading === product._id;

                      return (
                        <div
                          key={product._id}
                          className="flex flex-col gap-4 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                        >
                          <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:w-24">
                            {product.image && (
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="96px"
                                unoptimized
                                className="object-cover"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-slate-900">
                              {product.name}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                              {product.category} · {product.condition}
                            </p>
                            <p className="mt-2 text-lg font-extrabold text-emerald-700">
                              {formatMoney(product.price)}
                            </p>
                            <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${productStatus.className}`}>
                              {productStatus.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <Link
                              href={`/seller/dashboard/products/${product._id}/edit`}
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={13} />
                              Edit
                            </Link>

                            {product.status === "approved" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleToggleAvailability(product)
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                              >
                                <Power size={13} />
                                {product.isActive ? "Deactivate" : "Activate"}
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleDeleteProduct(product._id)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <Trash2 size={13} />
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">
                  Quick Actions
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your seller activities.
                </p>

                <div className="mt-6 space-y-3">
                  <a
                    href="#orders"
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-4 hover:border-emerald-200 hover:bg-emerald-50"
                  >
                    <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                      <ShoppingBag
                        size={19}
                        className="text-blue-600"
                      />
                      Manage Orders
                    </span>
                    <ArrowRight
                      size={17}
                      className="text-emerald-600"
                    />
                  </a>

                  <Link
                    href="/seller/dashboard/products/new"
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-4 hover:border-emerald-200 hover:bg-emerald-50"
                  >
                    <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                      <Plus
                        size={19}
                        className="text-emerald-600"
                      />
                      Add New Product
                    </span>
                    <ArrowRight
                      size={17}
                      className="text-emerald-600"
                    />
                  </Link>

                  <Link
                    href="/"
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-4 hover:border-emerald-200 hover:bg-emerald-50"
                  >
                    <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                      <ShoppingCart
                        size={19}
                        className="text-purple-600"
                      />
                      Browse Marketplace
                    </span>
                    <ArrowRight
                      size={17}
                      className="text-slate-400"
                    />
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
