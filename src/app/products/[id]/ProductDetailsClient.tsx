
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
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
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import type { Product } from "@/constants/products";

interface ProductDetailsClientProps {
  product: Product;
}

export default function ProductDetailsClient({
  product,
}: ProductDetailsClientProps) {
  const { data: session } = useSession();
  const [isFavorite, setIsFavorite] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

 
  // Check whether product exists in wishlist
  useEffect(() => {
    if (!session?.user) {
      return;
    }

    let cancelled = false;

    const fetchWishlist = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/wishlist`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        if (!response.ok) return;

        const result = await response.json();

        if (!result.success || cancelled) return;

        const exists = result.data.some(
          (item: { _id: string }) =>
            String(item._id) === String(product.id),
        );

        if (!cancelled) {
          setIsFavorite(exists);
        }
      } catch (error) {
        console.error("Failed to load wishlist:", error);
      }
    };

    fetchWishlist();

    return () => {
      cancelled = true;
    };
  }, [product.id, session?.user]);


  // Toggle wishlist
  const toggleFavorite = async () => {
    if (!session?.user) {
      toast.error("Please login to use your wishlist.");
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
        `${process.env.NEXT_PUBLIC_API_URL}/api/wishlist/${product.id}`,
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
                    isFavorite ? "fill-rose-500 text-rose-500" : ""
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
                {(product.oldPrice - product.price).toLocaleString("en-BD")}
              </span>
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={18} className="text-emerald-600" />
              {product.location}, Bangladesh
            </div>

            <div className="my-8 border-t border-slate-200" />

            {/* Description */}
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

            {/* Action Buttons */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() =>
                  toast("Order functionality will be connected soon.")
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <ShoppingBag size={19} />
                Buy Now
              </button>

              <button
                onClick={() =>
                  toast("Seller contact functionality will be connected soon.")
                }
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-4 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
              >
                Contact Seller
              </button>
            </div>

            {/* Trust Information */}
            <div className="mt-6 grid gap-4 rounded-xl bg-emerald-50 p-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <ShieldCheck className="shrink-0 text-emerald-600" size={25} />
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
                <Truck className="shrink-0 text-emerald-600" size={25} />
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
    </main>
  );
}