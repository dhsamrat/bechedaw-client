
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Heart,
  Package,
  Star,
  ArrowRight,
  Search,
  UserRound,
  Clock,
  ShoppingCart,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface Order {
  _id: string;
  productName: string;
  productImage: string;
  totalPrice: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface Review {
  _id: string;
}

interface WishlistProduct {
  _id: string;
}

interface WishlistResponse {
  success: boolean;
  data?: WishlistProduct[];
  count?: number;
  message?: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BuyerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [orders, setOrders] = useState<Order[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");

  const loadDashboardData = useCallback(async () => {
    setDataLoading(true);
    setDataError("");

    try {
      const [
        ordersResponse,
        reviewsResponse,
        wishlistResponse,
      ] = await Promise.allSettled([
        fetch(`${API_URL}/api/orders/my-orders`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/reviews/my-reviews`, {
          credentials: "include",
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/wishlist`, {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      let hasError = false;

      // Load orders
      if (ordersResponse.status === "fulfilled") {
        const response = ordersResponse.value;
        const result = await response.json();

        if (response.ok && result.success) {
          const orderData = result.data?.orders ?? result.data ?? [];
          setOrders(Array.isArray(orderData) ? orderData : []);
        } else {
          hasError = true;
        }
      } else {
        hasError = true;
      }

      // Load reviews
      if (reviewsResponse.status === "fulfilled") {
        const response = reviewsResponse.value;
        const result = await response.json();

        if (response.ok && result.success) {
          const reviewData = result.data?.reviews ?? result.data ?? [];
          const reviews: Review[] = Array.isArray(reviewData)
            ? reviewData
            : [];

          setReviewCount(reviews.length);
        } else {
          hasError = true;
        }
      } else {
        hasError = true;
      }

      // Load wishlist
      if (wishlistResponse.status === "fulfilled") {
        const response = wishlistResponse.value;
        const result =
          (await response.json()) as WishlistResponse;

        if (response.ok && result.success) {
          const count =
            typeof result.count === "number"
              ? result.count
              : Array.isArray(result.data)
                ? result.data.length
                : 0;

          setWishlistCount(count);
        } else {
          hasError = true;
        }
      } else {
        hasError = true;
      }

      if (hasError) {
        setDataError(
          "Some dashboard information could not be loaded. Please refresh.",
        );
      }
    } catch (error) {
      console.error("Dashboard data loading failed:", error);
      setDataError(
        "Unable to load dashboard information. Please try again.",
      );
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || !user || user.role !== "user") return;

    const timer = window.setTimeout(() => {
      void loadDashboardData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, user, loadDashboardData]);

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "user") {
      router.replace("/");
    }
  }, [isPending, user, router]);

  if (isPending || !user || user.role !== "user") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
      </main>
    );
  }

  const pendingOrders = orders.filter((order) =>
    ["pending", "confirmed", "shipped"].includes(order.status),
  ).length;

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      description: "Your placed orders",
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Wishlist Items",
      value: wishlistCount,
      description: "Products you saved",
      icon: Heart,
      color: "bg-rose-50 text-rose-600",
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      description: "Orders in progress",
      icon: Package,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "My Reviews",
      value: reviewCount,
      description: "Reviews you submitted",
      icon: Star,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {/* Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-emerald-600">
              BUYER DASHBOARD
            </p>

            <h1 className="text-3xl font-extrabold text-slate-900">
              Welcome back, {user.name?.split(" ")[0] || "Buyer"}!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your shopping activities and explore great deals.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </section>

        {/* Profile */}
        <section className="mb-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-2xl font-bold text-emerald-700">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900">
                {user.name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {user.email}
              </p>

              <span className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Buyer Account
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <UserRound size={18} />
              Personal Account
            </div>
          </div>
        </section>

        {/* Shopping Overview */}
        <section className="mb-10">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Shopping Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Keep track of your shopping activities.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadDashboardData()}
              disabled={dataLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-emerald-300 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {dataLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <RefreshCw size={16} />
              )}
              Refresh Data
            </button>
          </div>

          {dataError && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-amber-800">
                {dataError}
              </p>

              <button
                type="button"
                onClick={() => void loadDashboardData()}
                className="text-sm font-semibold text-amber-800 hover:underline"
              >
                Try Again
              </button>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <span className="text-2xl font-extrabold text-slate-900">
                      {dataLoading ? "—" : stat.value}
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

        {/* Recent Orders & Quick Actions */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Orders
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your latest purchase activity.
                </p>
              </div>

              <Clock size={21} className="text-slate-400" />
            </div>

            {dataLoading ? (
              <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 px-5 py-12">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
                <p className="mt-3 text-sm text-slate-500">
                  Loading your orders...
                </p>
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-xl bg-slate-50 px-5 py-12 text-center">
                <ShoppingCart
                  size={32}
                  className="mx-auto text-emerald-600"
                />

                <h3 className="mt-4 font-bold text-slate-800">
                  No orders yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Start exploring products and find something you love.
                </p>

                <Link
                  href="/products"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 hover:underline"
                >
                  Explore Products <ArrowRight size={17} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 4).map((order) => (
                  <Link
                    key={order._id}
                    href={`/dashboard/orders/${order._id}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-800">
                        {order.productName}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString("en-BD")}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-emerald-700">
                        ৳{Number(order.totalPrice || 0).toLocaleString("en-BD")}
                      </p>

                      <p className="mt-1 text-xs capitalize text-slate-500">
                        {order.status} · {order.paymentStatus}
                      </p>
                    </div>
                  </Link>
                ))}

                <Link
                  href="/dashboard/orders"
                  className="inline-flex items-center gap-2 pt-2 text-sm font-semibold text-emerald-600 hover:underline"
                >
                  View All Orders <ArrowRight size={17} />
                </Link>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage your marketplace activities.
            </p>

            <div className="mt-6 space-y-3">
              <Link
                href="/products"
                className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <Search size={19} className="text-emerald-600" />
                  Browse Products
                </span>

                <ArrowRight size={17} className="text-slate-400" />
              </Link>

              <Link
                href="/dashboard/orders"
                className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <Package size={19} className="text-blue-600" />
                  My Orders
                </span>

                <ArrowRight size={17} className="text-slate-400" />
              </Link>

              <Link
                href="/dashboard/reviews"
                className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <Star size={19} className="text-amber-500" />
                  My Reviews
                </span>

                <ArrowRight size={17} className="text-slate-400" />
              </Link>

              <Link
                href="/wishlist"
                className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <Heart size={19} className="text-rose-500" />
                  My Wishlist
                </span>

                <ArrowRight size={17} className="text-slate-400" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
