
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import type { Product } from "@/constants/products";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load wishlist from MongoDB
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/wishlist`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error("Failed to load wishlist.");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(
            result.message || "Failed to load wishlist.",
          );
        }

        const products: Product[] = result.data.map(
          (product: Product) => ({
            ...product,
            id: String(product._id),
          }),
        );

        setWishlist(products);
      } catch (error) {
        console.error("Wishlist loading failed:", error);
      } finally {
        setLoaded(true);
      }
    };

    fetchWishlist();
  }, []);

  // Remove product from MongoDB wishlist
  const removeFromWishlist = async (
    productId: string | number,
  ) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/wishlist/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to remove product.",
        );
      }

      setWishlist((previous) =>
        previous.filter(
          (product) =>
            String(product.id) !== String(productId),
        ),
      );
    } catch (error) {
      console.error("Wishlist removal failed:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    }
  };

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-slate-500">
          Loading your wishlist...
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <Heart className="h-8 w-8 fill-emerald-600 text-emerald-600" />

            <h1 className="text-3xl font-bold text-slate-900">
              My Wishlist
            </h1>
          </div>

          <p className="text-slate-500">
            All your favorite products in one place.
          </p>
        </div>

        {wishlist.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
            <ShoppingBag className="mx-auto mb-5 h-14 w-14 text-slate-300" />

            <h2 className="mb-2 text-xl font-semibold text-slate-800">
              Your wishlist is empty
            </h2>

            <p className="mb-6 text-slate-500">
              Explore products and save the ones you love.
            </p>

            <Link
              href="/products"
              className="inline-flex items-center rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-slate-500">
              {wishlist.length} saved product(s)
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {wishlist.map((product) => (
                <div
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <Link
                    href={`/products/${product.id}`}
                    className="relative block h-56 bg-slate-100"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  </Link>

                  <div className="p-5">
                    <p className="mb-2 text-xs font-medium text-emerald-600">
                      {product.category}
                    </p>

                    <Link href={`/products/${product.id}`}>
                      <h3 className="mb-2 line-clamp-1 font-semibold text-slate-900 hover:text-emerald-600">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="mb-4 text-xl font-bold text-emerald-700">
                      ৳{product.price.toLocaleString("en-BD")}
                    </p>

                    <button
                      onClick={() =>
                        removeFromWishlist(product.id)
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove from Wishlist
                    </button>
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
