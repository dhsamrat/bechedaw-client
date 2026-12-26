
"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  MapPin,
  CreditCard,
  Loader2,
  ShieldCheck,
  Star,
  Send,
} from "lucide-react";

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
  buyerId: string;
  sellerId: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface Review {
  _id: string;
  orderId: string;
  productId: string;
  productName: string;
  productImage: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function OrderDetailsContent() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Review states
  const [review, setReview] = useState<Review | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const fetchOrder = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/orders/${orderId}`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load order.");
      }

      setOrder(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  const fetchReview = useCallback(async () => {
    setReviewLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/reviews/order/${orderId}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load review.");
      }

      setReview(result.data || null);
    } catch (err) {
      setReview(null);
      toast.error(
        err instanceof Error ? err.message : "Unable to load review.",
      );
    } finally {
      setReviewLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchOrder();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchOrder]);

  useEffect(() => {
  if (order?.status !== "delivered" || order.paymentStatus !== "paid") {
    return;
  }

  const timer = window.setTimeout(() => {
    void fetchReview();
  }, 0);

  return () => window.clearTimeout(timer);
}, [order?.status, order?.paymentStatus, fetchReview]);

  const markAsDelivered = async () => {
    if (!order || deliveryLoading) return;

    const confirmed = window.confirm(
      "Have you received this product? Confirm delivery?",
    );

    if (!confirmed) return;

    setDeliveryLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/orders/${order._id}/delivered`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to confirm delivery.");
      }

      toast.success("Delivery confirmed successfully.");
      await fetchOrder();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setDeliveryLoading(false);
    }
  };

  const retryPayment = async () => {
    if (!order || paymentLoading) return;

    setPaymentLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/payments/checkout`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: order._id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to start payment.");
      }

      const checkoutUrl = result.data?.url;

      if (!checkoutUrl) {
        throw new Error("Stripe Checkout URL was not returned.");
      }

      window.location.assign(checkoutUrl);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Payment could not start.",
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!order || reviewSubmitting || review) return;

    if (order.status !== "delivered" || order.paymentStatus !== "paid") {
      toast.error("Only delivered and paid orders can be reviewed.");
      return;
    }

    const trimmedComment = comment.trim();

    if (trimmedComment.length < 5) {
      toast.error("Please write at least 5 characters in your review.");
      return;
    }

    if (trimmedComment.length > 1000) {
      toast.error("Review cannot exceed 1000 characters.");
      return;
    }

    setReviewSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: order._id,
          rating,
          comment: trimmedComment,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit review.");
      }

      toast.success("Your review has been submitted successfully.");
      setComment("");
      setRating(5);

      await fetchReview();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const statusStyle = (status: OrderStatus) => {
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

  const paymentStyle = (status: PaymentStatus) => {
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

  const timeline = [
    {
      title: "Order Placed",
      description: "Your order has been created.",
      icon: <Package size={18} />,
      completed: true,
    },
    {
      title: "Order Confirmed",
      description: "Payment verified and order confirmed.",
      icon: <CheckCircle size={18} />,
      completed: ["confirmed", "shipped", "delivered"].includes(
        order?.status || "",
      ),
    },
    {
      title: "Order Shipped",
      description: "The seller has shipped your product.",
      icon: <Truck size={18} />,
      completed: ["shipped", "delivered"].includes(order?.status || ""),
    },
    {
      title: "Order Delivered",
      description: "You have received the product.",
      icon: <CheckCircle size={18} />,
      completed: order?.status === "delivered",
    },
  ];

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <Loader2
            className="mx-auto animate-spin text-emerald-600"
            size={36}
          />
          <p className="mt-4 text-slate-500">
            Loading order details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <XCircle className="mx-auto text-red-500" size={42} />

          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Unable to Load Order
          </h1>

          <p className="mt-2 text-sm text-red-600">
            {error || "Order not found."}
          </p>

          <button
            onClick={() => void fetchOrder()}
            className="mt-5 rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Try Again
          </button>

          <div>
            <Link
              href="/dashboard/orders"
              className="mt-4 inline-block text-sm font-semibold text-slate-600 hover:text-emerald-600"
            >
              Back to My Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard/orders"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to My Orders
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-emerald-600">
              ORDER DETAILS
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              Order Information
            </h1>

            <p className="mt-2 break-all text-sm text-slate-500">
              Order ID: {order._id}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center rounded-full px-4 py-2 text-xs font-bold capitalize ${statusStyle(order.status)}`}
            >
              {order.status}
            </span>

            <span
              className={`inline-flex items-center rounded-full px-4 py-2 text-xs font-bold capitalize ${paymentStyle(order.paymentStatus)}`}
            >
              {order.paymentStatus}
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="mb-5 text-lg font-bold text-slate-900">
                Product Information
              </h2>

              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-36">
                  <Image
                    src={order.productImage}
                    alt={order.productName}
                    fill
                    unoptimized
                    sizes="144px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900">
                    {order.productName}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Quantity: {order.quantity}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Unit Price: ৳
                    {order.unitPrice.toLocaleString("en-BD")}
                  </p>

                  <p className="mt-3 text-xl font-extrabold text-emerald-700">
                    ৳{order.totalPrice.toLocaleString("en-BD")}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="mb-6 text-lg font-bold text-slate-900">
                Order Timeline
              </h2>

              <div className="space-y-6">
                {timeline.map((item, index) => (
                  <div key={item.title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          item.completed
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {item.icon}
                      </div>

                      {index !== timeline.length - 1 && (
                        <div
                          className={`mt-2 h-8 w-0.5 ${
                            item.completed
                              ? "bg-emerald-300"
                              : "bg-slate-200"
                          }`}
                        />
                      )}
                    </div>

                    <div className="pt-1">
                      <h3
                        className={`text-sm font-bold ${
                          item.completed
                            ? "text-slate-900"
                            : "text-slate-400"
                        }`}
                      >
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-bold text-slate-900">
                Seller Information
              </h2>

              <p className="text-sm text-slate-500">
                Seller Account ID
              </p>

              <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                {order.sellerId}
              </p>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                <MapPin size={19} className="text-emerald-600" />
                Shipping Address
              </h2>

              <p className="font-semibold text-slate-800">
                {order.shippingAddress.fullName}
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {order.shippingAddress.address}
                <br />
                {order.shippingAddress.city}
              </p>

              <p className="mt-2 text-sm text-slate-600">
                Phone: {order.shippingAddress.phone}
              </p>
            </section>

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                <CreditCard size={19} className="text-emerald-600" />
                Payment Summary
              </h2>

              <div className="flex justify-between text-sm text-slate-500">
                <span>Unit Price</span>
                <span>
                  ৳{order.unitPrice.toLocaleString("en-BD")}
                </span>
              </div>

              <div className="mt-3 flex justify-between text-sm text-slate-500">
                <span>Quantity</span>
                <span>{order.quantity}</span>
              </div>

              <div className="mt-4 flex justify-between border-t border-slate-100 pt-4">
                <span className="font-bold text-slate-900">
                  Total
                </span>

                <span className="text-xl font-extrabold text-emerald-700">
                  ৳{order.totalPrice.toLocaleString("en-BD")}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck size={16} className="text-emerald-600" />
                Secure marketplace order
              </div>
            </section>

            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <Clock size={18} className="text-emerald-600" />
                Order Date
              </h2>

              <p className="mt-3 text-sm text-slate-600">
                {new Date(order.createdAt).toLocaleString("en-BD", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </section>
          </div>
        </div>

        {/* Order Actions */}
        <section className="mt-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          {order.status === "pending" &&
          ["unpaid", "failed", "pending"].includes(order.paymentStatus) ? (
            <>
              <h2 className="font-bold text-slate-900">
                Complete Your Payment
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your order is waiting for payment. Continue to Stripe Checkout
                to complete your payment.
              </p>

              <button
                onClick={retryPayment}
                disabled={paymentLoading}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {paymentLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <CreditCard size={18} />
                )}

                {paymentLoading
                  ? "Redirecting..."
                  : "Pay Now / Retry Payment"}
              </button>
            </>
          ) : order.status === "shipped" &&
            order.paymentStatus === "paid" ? (
            <>
              <h2 className="font-bold text-slate-900">
                Have you received your product?
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Confirm delivery only after you have received the product.
              </p>

              <button
                onClick={markAsDelivered}
                disabled={deliveryLoading}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {deliveryLoading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <CheckCircle size={18} />
                )}

                {deliveryLoading
                  ? "Confirming..."
                  : "Mark as Delivered"}
              </button>
            </>
          ) : order.status === "delivered" ? (
            <>
              <div className="flex items-center gap-2">
                <CheckCircle className="text-emerald-600" size={21} />
                <h2 className="font-bold text-emerald-700">
                  Product Delivered Successfully
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Your delivery is confirmed.
              </p>

              {order.paymentStatus === "paid" && (
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <Star className="text-amber-500" size={21} />
                    Product Review
                  </h3>

                  {reviewLoading ? (
                    <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
                      <Loader2 size={18} className="animate-spin" />
                      Checking your review...
                    </div>
                  ) : review ? (
                    <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-bold text-emerald-800">
                            Your review has been submitted
                          </p>

                          <div className="mt-2 flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, index) => (
                              <Star
                                key={index}
                                size={19}
                                className={
                                  index < review.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-300"
                                }
                              />
                            ))}

                            <span className="ml-2 text-sm font-semibold text-slate-700">
                              {review.rating}/5
                            </span>
                          </div>
                        </div>

                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Reviewed
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-6 text-slate-700">
                        {review.comment}
                      </p>

                      <p className="mt-3 text-xs text-slate-500">
                        Submitted on{" "}
                        {new Date(review.createdAt).toLocaleDateString(
                          "en-BD",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </p>

                      <Link
                        href="/dashboard/reviews"
                        className="mt-4 inline-flex items-center text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                      >
                        View My Reviews →
                      </Link>
                    </div>
                  ) : (
                    <form onSubmit={submitReview} className="mt-4 space-y-5">
                      <div>
                        <p className="mb-3 text-sm font-semibold text-slate-700">
                          Rate your experience
                        </p>

                        <div className="flex items-center gap-2">
                          {Array.from({ length: 5 }).map((_, index) => {
                            const value = index + 1;

                            return (
                              <button
                                key={value}
                                type="button"
                                onClick={() => setRating(value)}
                                aria-label={`Rate ${value} out of 5`}
                                className="rounded-md p-1 transition hover:scale-110"
                              >
                                <Star
                                  size={30}
                                  className={
                                    value <= rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-slate-300"
                                  }
                                />
                              </button>
                            );
                          })}

                          <span className="ml-2 text-sm font-semibold text-slate-600">
                            {rating}/5
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="review-comment"
                          className="mb-2 block text-sm font-semibold text-slate-700"
                        >
                          Write your review
                        </label>

                        <textarea
                          id="review-comment"
                          value={comment}
                          onChange={(event) => setComment(event.target.value)}
                          placeholder="Share your experience with this product..."
                          rows={4}
                          minLength={5}
                          maxLength={1000}
                          required
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                        />

                        <p className="mt-1 text-right text-xs text-slate-400">
                          {comment.length}/1000 characters
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={
                          reviewSubmitting || comment.trim().length < 5
                        }
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                      >
                        {reviewSubmitting ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : (
                          <Send size={17} />
                        )}

                        {reviewSubmitting
                          ? "Submitting Review..."
                          : "Submit Review"}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </>
          ) : order.status === "cancelled" ? (
            <p className="font-semibold text-red-600">
              This order has been cancelled.
            </p>
          ) : order.status === "refunded" ? (
            <p className="font-semibold text-slate-600">
              This order has been refunded.
            </p>
          ) : (
            <p className="text-sm text-slate-500">
              You can confirm delivery after the seller ships your paid order.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <div className="text-center">
            <Loader2
              className="mx-auto animate-spin text-emerald-600"
              size={36}
            />
            <p className="mt-4 text-slate-500">
              Loading order details...
            </p>
          </div>
        </main>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
