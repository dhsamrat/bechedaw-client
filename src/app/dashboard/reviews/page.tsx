"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Star,
  Loader2,
  MessageSquare,
  Package,
  RefreshCw,
} from "lucide-react";

interface Review {
  _id: string;
  orderId: string;
  productName: string;
  productImage: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/reviews/my-reviews`,
        {
          credentials: "include",
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load reviews.");
      }

      setReviews(result.data || []);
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
      void fetchReviews();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchReviews]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-600"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-emerald-600">
              BUYER DASHBOARD
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              My Reviews
            </h1>

            <p className="mt-2 text-slate-500">
              View the reviews you have submitted.
            </p>
          </div>

          <button
            onClick={() => void fetchReviews()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-emerald-500 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-12 text-center">
            <Loader2
              size={34}
              className="mx-auto animate-spin text-emerald-600"
            />
            <p className="mt-4 text-slate-500">Loading reviews...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="text-red-600">{error}</p>
            <button
              onClick={() => void fetchReviews()}
              className="mt-4 rounded-lg bg-emerald-600 px-5 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
            <MessageSquare
              size={45}
              className="mx-auto text-emerald-500"
            />
            <h2 className="mt-5 text-xl font-bold text-slate-800">
              No Reviews Yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Reviews you submit after receiving products will appear here.
            </p>
            <Link
              href="/dashboard/orders"
              className="mt-6 inline-block rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
            >
              View My Orders
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">Total Reviews</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {reviews.length}
              </p>
            </div>

            {reviews.map((review) => (
              <article
                key={review._id}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {review.productImage ? (
                      <Image
                        src={review.productImage}
                        alt={review.productName}
                        fill
                        unoptimized
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      <Package className="m-auto h-full text-slate-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-slate-900">
                      {review.productName}
                    </h2>

                    <div className="mt-2 flex gap-1">
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          size={17}
                          className={
                            index < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }
                        />
                      ))}
                      <span className="ml-1 text-xs text-slate-500">
                        {review.rating}/5
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {review.comment}
                    </p>

                    <p className="mt-3 text-xs text-slate-400">
                      Reviewed:{" "}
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
                      href={`/dashboard/orders/${review.orderId}`}
                      className="mt-3 inline-block text-sm font-semibold text-emerald-600 hover:underline"
                    >
                      View Order
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}