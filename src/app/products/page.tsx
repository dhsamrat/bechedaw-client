
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Heart,
  ArrowUpDown,
  Package,
  X,
} from "lucide-react";
import type { Product } from "@/constants/products";
const categories = [
  "All Categories",
  "Electronics",
  "Mobile Phones",
  "Fashion",
  "Home & Living",
  "Vehicles",
  "Books",
  "Sports",
];

export default function ProductsPage() {
  const [marketplaceProducts, setMarketplaceProducts] =
    useState<Product[]>([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [sort, setSort] = useState("default");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);
 const [favorites, setFavorites] = useState<(string | number)[]>([]);

useEffect(() => {
    
  const fetchProducts = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products`,
        {
          cache: "no-store",
        },

        
      );

      

      const result = (await response.json()) as {
        success: boolean;
        message?: string;
        data: Array<Omit<Product, "id"> & { _id: string }>;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load products.");
      }

      const fetchedProducts: Product[] = result.data.map((product) => ({
        ...product,
        id: product._id,
      }));

      setMarketplaceProducts(fetchedProducts);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  };

  fetchProducts();
}, []);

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

      if (!response.ok) return;

      const result = await response.json();

      if (!result.success) return;

      const wishlistIds = result.data.map(
        (product: Product) => String(product._id),
      );

      setFavorites(wishlistIds);
    } catch (error) {
      console.error("Failed to load wishlist:", error);
    }
  };

  fetchWishlist();
}, []);

  

  const filteredProducts = useMemo(() => {
    let result = marketplaceProducts.filter((product: Product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All Categories" ||
        product.category === category;

      const matchesMin =
        minPrice === "" || product.price >= Number(minPrice);

      const matchesMax =
        maxPrice === "" || product.price <= Number(maxPrice);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesMin &&
        matchesMax
      );
    });

    if (sort === "low-to-high") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sort === "high-to-low") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    return result;
  }, [marketplaceProducts, search, category, sort, minPrice, maxPrice]);

const toggleFavorite = async (id: string | number) => {
  const productId = String(id);
  const isFavorite = favorites.some(
    (item) => String(item) === productId,
  );

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/wishlist/${productId}`,
      {
        method: isFavorite ? "DELETE" : "POST",
        credentials: "include",
      },
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Wishlist update failed.");
    }

    setFavorites((previous) =>
      isFavorite
        ? previous.filter((item) => String(item) !== productId)
        : [...previous, productId],
    );
  } catch (error) {
    console.error("Wishlist update failed:", error);
    alert(
      error instanceof Error
        ? error.message
        : "Something went wrong.",
    );
  }
};
  const clearFilters = () => {
    setSearch("");
    setCategory("All Categories");
    setMinPrice("");
    setMaxPrice("");
    setSort("default");
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <section className="bg-emerald-700 px-5 py-14 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-emerald-200">
            Explore Bechedaw Marketplace
          </p>

          <h1 className="text-3xl font-extrabold sm:text-4xl">
            Find Products You Love
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-100 sm:text-base">
            Discover great deals from people in your community.
            Buy and sell pre-loved products with confidence.
          </p>

          <div className="mt-7 flex max-w-2xl items-center gap-3 rounded-xl bg-white p-2 shadow-lg">
            <Search className="ml-2 shrink-0 text-slate-400" size={21} />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="min-w-0 flex-1 px-2 py-2 text-sm text-slate-800 outline-none"
            />

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex shrink-0 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <SlidersHorizontal size={17} />
              Filters
            </button>
          </div>
        </div>
      </section>

      {/* Marketplace Content */}
      <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {/* Categories */}
        <div className="mb-8">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Browse Categories
          </h2>

          <div className="flex gap-3 overflow-x-auto pb-3">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition ${
                  category === item
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                Filter Products
              </h3>

              <button
                onClick={() => setShowFilters(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Category
                </label>

                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Minimum Price (৳)
                </label>

                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="Minimum price"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Maximum Price (৳)
                </label>

                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="Maximum price"
                  className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              onClick={clearFilters}
              className="mt-5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Products Heading */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Explore Products
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {filteredProducts.length} products
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown size={17} className="text-slate-400" />

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="default">Sort: Recommended</option>
              <option value="low-to-high">Price: Low to High</option>
              <option value="high-to-low">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm">
                    {product.condition}
                  </span>

                  <button
                    onClick={() => toggleFavorite(product.id)}
                    aria-label="Toggle wishlist"
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition hover:text-rose-500"
                  >
                    <Heart
                      size={19}
                      className={
                        favorites.includes(product.id)
                          ? "fill-rose-500 text-rose-500"
                          : ""
                      }
                    />
                  </button>
                </div>

                <div className="p-4">
                  <p className="text-xs font-semibold text-emerald-600">
                    {product.category}
                  </p>

                  <h3 className="mt-2 line-clamp-1 font-bold text-slate-900">
                    {product.name}
                  </h3>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xl font-extrabold text-emerald-700">
                      ৳{product.price.toLocaleString("en-BD")}
                    </span>

                    <span className="text-sm text-slate-400 line-through">
                      ৳{product.oldPrice.toLocaleString("en-BD")}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={14} />
                      {product.location}
                    </div>

                    <Link
                      href={`/products/${product.id}`}
                      className="text-xs font-bold text-emerald-600 transition hover:text-emerald-700"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center">
            <Package size={42} className="mx-auto text-slate-300" />

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              No products found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
