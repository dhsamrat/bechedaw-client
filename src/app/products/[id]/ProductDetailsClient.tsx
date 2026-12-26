
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  MapPin,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Package,
  Tag,
  X,
  Loader2,
  Star,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import type { Product } from "@/constants/products";

interface ProductDetailsClientProps {
  product: Product;
}

interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
}

interface ProductReview {
  _id: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewResponse {
  reviews: ProductReview[];
  summary: {
    averageRating: number;
    totalReviews: number;
  };
  sellerRating: {
    averageRating: number;
    totalReviews: number;
  };
}

export default function ProductDetailsClient({
  product,
}: ProductDetailsClientProps) {
  const router = useRouter();
  const { data: session } = useSession();

  const [isFavorite, setIsFavorite] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [shippingAddress, setShippingAddress] =
    useState<ShippingAddress>({
      fullName: "",
      phone: "",
      address: "",
      city: "",
    });

  const [reviewData, setReviewData] =
    useState<ReviewResponse | null>(null);

  const [reviewsLoading, setReviewsLoading] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Load wishlist
  useEffect(() => {
    if (!session?.user) return;

    let cancelled = false;

    const fetchWishlist = async () => {
      try {
        const response = await fetch(`${API_URL}/api/wishlist`, {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = await response.json();

        if (!result.success || cancelled) return;

        const exists = result.data.some(
          (item: { _id: string }) =>
            String(item._id) === String(product.id),
        );

        if (!cancelled) setIsFavorite(exists);
      } catch (error) {
        console.error("Failed to load wishlist:", error);
      }
    };

    fetchWishlist();

    return () => {
      cancelled = true;
    };
  }, [product.id, session?.user, API_URL]);

  // Load public product reviews and seller rating
  useEffect(() => {
    let cancelled = false;

    const fetchProductReviews = async () => {
      setReviewsLoading(true);

      try {
        const response = await fetch(
          `${API_URL}/api/reviews/product/${product.id}`,
          {
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load reviews.",
          );
        }

        if (!cancelled) {
          setReviewData(result.data);
        }
      } catch (error) {
        console.error("Failed to load product reviews:", error);

        if (!cancelled) {
          setReviewData(null);
        }
      } finally {
        if (!cancelled) {
          setReviewsLoading(false);
        }
      }
    };

    fetchProductReviews();

    return () => {
      cancelled = true;
    };
  }, [API_URL, product.id]);

  // Toggle wishlist
  const toggleFavorite = async () => {
    if (!session?.user) {
      toast.error("Please login to use your wishlist.");
      router.push("/login");
      return;
    }

    if (session.user.role !== "user") {
      toast.error("Only buyers can use the wishlist.");
      return;
    }

    if (wishlistLoading) return;

    setWishlistLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/wishlist/${product.id}`,
        {
          method: isFavorite ? "DELETE" : "POST",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Wishlist update failed.");
      }

      setIsFavorite(!isFavorite);

      toast.success(
        isFavorite
          ? "Removed from wishlist."
          : "Added to wishlist.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  // Open order form
  const handleBuyNow = () => {
    if (!session?.user) {
      toast.error("Please login before placing an order.");
      router.push("/login");
      return;
    }

    if (!["user", "seller"].includes(session.user.role)) {
      toast.error("Administrators cannot place orders.");
      return;
    }

    if (
      session.user.role === "seller" &&
      session.user.sellerStatus !== "approved"
    ) {
      toast.error(
        "Your seller account must be approved before purchasing.",
      );
      return;
    }

    setShowOrderForm(true);
  };

  // Create order and redirect to Stripe Checkout
  const handleCreateOrder = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (orderLoading) return;

    setOrderLoading(true);

    try {
      // Step 1: Create order on the server
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: String(product.id),
          quantity,
          shippingAddress,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to create order.",
        );
      }

      const orderId =
        result.data?._id || result.data?.insertedId;

      if (!orderId) {
        throw new Error(
          "Order created, but order ID was not returned.",
        );
      }

      // Step 2: Create Stripe Checkout Session
      const paymentResponse = await fetch(
        `${API_URL}/api/payments/checkout`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ orderId }),
        },
      );

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentResult.success) {
        throw new Error(
          paymentResult.message || "Unable to start payment.",
        );
      }

      const checkoutUrl = paymentResult.data?.url;

      if (!checkoutUrl) {
        throw new Error(
          "Stripe Checkout URL was not returned.",
        );
      }

      // Step 3: Redirect to Stripe
      window.location.assign(checkoutUrl);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setOrderLoading(false);
    }
  };

  const updateShippingAddress = (
    field: keyof ShippingAddress,
    value: string,
  ) => {
    setShippingAddress((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Breadcrumb */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-5 lg:px-8">
          <Link
            href="/products"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-600"
          >
            <ArrowLeft size={18} />
            Back to Products
          </Link>
        </div>
      </section>

      {/* Product Details */}
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Product Image */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="relative h-[350px] sm:h-[480px]">
              <Image
                src={product.image}
                alt={product.name}
                fill
                unoptimized
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />

              <span className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 text-xs font-bold text-emerald-700 shadow">
                {product.condition}
              </span>
            </div>
          </div>

          {/* Product Information */}
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
                {product.category}
              </span>

              <button
                onClick={toggleFavorite}
                disabled={wishlistLoading}
                aria-label="Toggle wishlist"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Heart
                  size={21}
                  className={
                    isFavorite
                      ? "fill-rose-500 text-rose-500"
                      : ""
                  }
                />
              </button>
            </div>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-extrabold text-emerald-700">
                ৳{product.price.toLocaleString("en-BD")}
              </span>

              <span className="text-lg text-slate-400 line-through">
                ৳{product.oldPrice.toLocaleString("en-BD")}
              </span>

              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
                Save ৳
                {(product.oldPrice - product.price).toLocaleString(
                  "en-BD",
                )}
              </span>
            </div>

            {/* Product Rating Summary */}
            {!reviewsLoading && reviewData && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star
                    size={19}
                    className="fill-amber-400 text-amber-400"
                  />
                  <span className="font-bold text-slate-800">
                    {reviewData.summary.averageRating.toFixed(1)}
                  </span>
                </div>

                <span className="text-sm text-slate-500">
                  ({reviewData.summary.totalReviews} reviews)
                </span>
              </div>
            )}

            <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={18} className="text-emerald-600" />
              {product.location}, Bangladesh
            </div>

            <div className="my-8 border-t border-slate-200" />

            <h2 className="text-lg font-bold text-slate-900">
              Product Description
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              {product.description}
            </p>

            {/* Product Information */}
            <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900">
                Product Information
              </h3>

              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Tag size={17} />
                    Category
                  </span>
                  <span className="font-semibold text-slate-800">
                    {product.category}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Package size={17} />
                    Condition
                  </span>
                  <span className="font-semibold text-slate-800">
                    {product.condition}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-500">
                    <MapPin size={17} />
                    Location
                  </span>
                  <span className="font-semibold text-slate-800">
                    {product.location}
                  </span>
                </div>
              </div>
            </div>

            {/* Seller Rating */}
            {!reviewsLoading && reviewData && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="font-bold text-slate-900">
                  Seller Rating
                </h3>

                <div className="mt-3 flex items-center gap-2">
                  <Star
                    size={22}
                    className="fill-amber-400 text-amber-400"
                  />

                  <span className="text-xl font-extrabold text-slate-900">
                    {reviewData.sellerRating.averageRating.toFixed(1)}
                  </span>

                  <span className="text-sm text-slate-500">
                    / 5 ({reviewData.sellerRating.totalReviews} reviews)
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <ShoppingBag size={19} />
                Buy Now
              </button>

              <button
                onClick={() =>
                  toast(
                    "Seller contact functionality will be connected soon.",
                  )
                }
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-4 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
              >
                Contact Seller
              </button>
            </div>

            {/* Trust Information */}
            <div className="mt-6 grid gap-4 rounded-xl bg-emerald-50 p-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <ShieldCheck
                  className="shrink-0 text-emerald-600"
                  size={25}
                />
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Safe Marketplace
                  </p>
                  <p className="text-xs text-slate-500">
                    Shop with confidence
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Truck
                  className="shrink-0 text-emerald-600"
                  size={25}
                />
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Easy Communication
                  </p>
                  <p className="text-xs text-slate-500">
                    Connect with local sellers
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mx-auto max-w-7xl px-5 pb-12 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Customer Reviews
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Honest feedback from buyers who purchased this product.
            </p>
          </div>

          <div className="my-7 border-t border-slate-200" />

          {reviewsLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
              <Loader2 size={20} className="animate-spin" />
              Loading reviews...
            </div>
          ) : !reviewData || reviewData.reviews.length === 0 ? (
            <div className="py-10 text-center">
              <Star
                className="mx-auto text-slate-300"
                size={38}
              />

              <h3 className="mt-3 font-bold text-slate-800">
                No Reviews Yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Be the first buyer to review this product after delivery.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {reviewData.reviews.map((review) => (
                <article
                  key={review._id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {review.buyerName}
                      </h3>

                      <div className="mt-2 flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, index) => (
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

                        <span className="ml-2 text-sm font-semibold text-slate-700">
                          {review.rating}/5
                        </span>
                      </div>
                    </div>

                    <span className="text-xs text-slate-500">
                      {new Date(review.createdAt).toLocaleDateString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {review.comment}
                  </p>

                  <p className="mt-3 text-xs font-semibold text-emerald-700">
                    Verified purchase
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Shipping Form Modal */}
      {showOrderForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Shipping Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter your delivery details to place the order.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowOrderForm(false)}
                disabled={orderLoading}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
                aria-label="Close order form"
              >
                <X size={21} />
              </button>
            </div>

            <form
              onSubmit={handleCreateOrder}
              className="space-y-4 p-5"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={shippingAddress.fullName}
                  onChange={(event) =>
                    updateShippingAddress(
                      "fullName",
                      event.target.value,
                    )
                  }
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>

                <input
                  required
                  minLength={8}
                  maxLength={20}
                  type="tel"
                  value={shippingAddress.phone}
                  onChange={(event) =>
                    updateShippingAddress(
                      "phone",
                      event.target.value,
                    )
                  }
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Delivery Address
                </label>

                <textarea
                  required
                  minLength={5}
                  maxLength={300}
                  rows={3}
                  value={shippingAddress.address}
                  onChange={(event) =>
                    updateShippingAddress(
                      "address",
                      event.target.value,
                    )
                  }
                  placeholder="House, road, area..."
                  className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  City
                </label>

                <input
                  required
                  minLength={2}
                  maxLength={100}
                  value={shippingAddress.city}
                  onChange={(event) =>
                    updateShippingAddress(
                      "city",
                      event.target.value,
                    )
                  }
                  placeholder="Enter your city"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Quantity
                </label>

                <input
                  type="number"
                  required
                  min={1}
                  max={10}
                  value={quantity}
                  onChange={(event) =>
                    setQuantity(
                      Math.min(
                        10,
                        Math.max(1, Number(event.target.value) || 1),
                      ),
                    )
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="rounded-xl bg-emerald-50 p-4">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>Unit Price</span>
                  <span>
                    ৳{product.price.toLocaleString("en-BD")}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between text-sm text-slate-600">
                  <span>Quantity</span>
                  <span>{quantity}</span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-emerald-200 pt-3">
                  <span className="font-bold text-slate-900">
                    Total Amount
                  </span>

                  <span className="text-xl font-extrabold text-emerald-700">
                    ৳{(product.price * quantity).toLocaleString("en-BD")}
                  </span>
                </div>
              </div>

              <p className="text-xs leading-5 text-slate-500">
                You will be redirected to Stripes secure checkout
                page to complete your payment.
              </p>

              <button
                type="submit"
                disabled={orderLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {orderLoading ? (
                  <>
                    <Loader2
                      size={19}
                      className="animate-spin"
                    />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <ShoppingBag size={19} />
                    Confirm Order
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
