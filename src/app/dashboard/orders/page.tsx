
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Eye,
  CreditCard,
  Loader2,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

interface Order {
  _id: string;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/orders/my-orders`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load orders.");
      }

      setOrders(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
  const timer = window.setTimeout(() => {
    void fetchOrders();
  }, 0);

  return () => window.clearTimeout(timer);
}, [fetchOrders]);
  const cancelOrder = async (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    setCancellingId(orderId);

    try {
      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to cancel order.");
      }

      toast.success("Order cancelled successfully.");
      await fetchOrders();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-700";
      case "confirmed":
        return "bg-blue-100 text-blue-700";
      case "shipped":
        return "bg-purple-100 text-purple-700";
      case "delivered":
        return "bg-emerald-100 text-emerald-700";
      case "cancelled":
      case "refunded":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return <Clock size={15} />;
      case "confirmed":
        return <CheckCircle size={15} />;
      case "shipped":
        return <Truck size={15} />;
      case "delivered":
        return <CheckCircle size={15} />;
      case "cancelled":
      case "refunded":
        return <XCircle size={15} />;
      default:
        return <Package size={15} />;
    }
  };

  const getPaymentStyle = (status: PaymentStatus) => {
    switch (status) {
      case "paid":
        return "bg-emerald-100 text-emerald-700";
      case "pending":
        return "bg-blue-100 text-blue-700";
      case "unpaid":
        return "bg-amber-100 text-amber-700";
      case "failed":
      case "refunded":
        return "bg-red-100 text-red-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-emerald-600">
              BUYER DASHBOARD
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              My Orders
            </h1>

            <p className="mt-2 text-slate-500">
              Track and manage your purchases.
            </p>
          </div>

          <button
            onClick={() => void fetchOrders()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh Orders
          </button>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <Loader2 className="mx-auto animate-spin text-emerald-600" size={34} />
            <p className="mt-4 text-slate-500">
              Loading your orders...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <XCircle className="mx-auto text-red-500" size={36} />
            <p className="mt-4 font-medium text-red-600">{error}</p>

            <button
              onClick={() => void fetchOrders()}
              className="mt-4 rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-700"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
            <ShoppingBag className="mx-auto text-emerald-500" size={48} />

            <h2 className="mt-5 text-xl font-bold text-slate-800">
              No Orders Yet
            </h2>

            <p className="mt-2 text-slate-500">
              Your purchases will appear here when you place an order.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-block rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <>
            {/* Order Summary */}
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total Orders</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {orders.length}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Active Orders</p>
                <p className="mt-2 text-2xl font-extrabold text-blue-600">
                  {
                    orders.filter((order) =>
                      ["pending", "confirmed", "shipped"].includes(
                        order.status,
                      ),
                    ).length
                  }
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Delivered Orders</p>
                <p className="mt-2 text-2xl font-extrabold text-emerald-600">
                  {orders.filter((order) => order.status === "delivered").length}
                </p>
              </div>
            </div>

            {/* Orders List */}
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    {/* Product Image */}
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <Image
                        src={order.productImage}
                        alt={order.productName}
                        fill
                        unoptimized
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-bold text-slate-800">
                        {order.productName}
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Order ID: {order._id}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Quantity: {order.quantity} × ৳
                        {order.unitPrice.toLocaleString("en-BD")}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Ordered:{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-BD", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    {/* Amount and Status */}
                    <div className="sm:min-w-44 sm:text-right">
                      <p className="text-xl font-extrabold text-emerald-700">
                        ৳{order.totalPrice.toLocaleString("en-BD")}
                      </p>

                      <span
                        className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                      >
                        {getStatusIcon(order.status)}
                        {order.status}
                      </span>

                      <div>
                        <span
                          className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${getPaymentStyle(order.paymentStatus)}`}
                        >
                          <CreditCard size={14} />
                          {order.paymentStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                    {order.status === "pending" &&
                      ["unpaid", "failed"].includes(order.paymentStatus) && (
                        <button
                          onClick={() => void cancelOrder(order._id)}
                          disabled={cancellingId === order._id}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {cancellingId === order._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <XCircle size={16} />
                          )}
                          Cancel Order
                        </button>
                      )}

                    <Link
                      href={`/dashboard/orders/${order._id}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <Eye size={16} />
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
