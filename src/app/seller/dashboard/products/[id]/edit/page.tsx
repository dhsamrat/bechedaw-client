
"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Save, Package, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface ProductForm {
  name: string;
  price: string;
  oldPrice: string;
  category: string;
  condition: string;
  location: string;
  image: string;
  description: string;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  oldPrice: number;
  category: string;
  condition: string;
  location: string;
  image: string;
  description: string;
}

const initialForm: ProductForm = {
  name: "",
  price: "",
  oldPrice: "",
  category: "",
  condition: "Used",
  location: "",
  image: "",
  description: "",
};

const categories = [
  "Electronics",
  "Fashion",
  "Home & Living",
  "Vehicles",
  "Sports & Outdoors",
  "Books",
  "Others",
];

function EditProductContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (
      user.role !== "seller" ||
      user.sellerStatus !== "approved"
    ) {
      router.replace("/seller/dashboard");
    }
  }, [isPending, user, router]);

  useEffect(() => {
    if (
      isPending ||
      !user ||
      user.role !== "seller" ||
      user.sellerStatus !== "approved" ||
      !productId
    ) {
      return;
    }

    let cancelled = false;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/products/my-products`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load product.",
          );
        }

        const products: Product[] = result.data;

        const product = products.find(
          (item) => item._id === productId,
        );

        if (!product) {
          throw new Error(
            "Product not found or you do not own this product.",
          );
        }

        if (!cancelled) {
          setForm({
            name: product.name,
            price: String(product.price),
            oldPrice: String(product.oldPrice),
            category: product.category,
            condition: product.condition,
            location: product.location,
            image: product.image,
            description: product.description,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load product.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [isPending, user, productId]);

  const handleChange = (
    field: keyof ProductForm,
    value: string,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products/${productId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            price: Number(form.price),
            oldPrice: Number(form.oldPrice),
            category: form.category,
            condition: form.condition,
            location: form.location.trim(),
            image: form.image.trim(),
            description: form.description.trim(),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update product.",
        );
      }

      setSuccess(
        "Product updated successfully! It is now waiting for admin approval.",
      );

      setTimeout(() => {
        router.push("/seller/dashboard");
        router.refresh();
      }, 1800);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (
    isPending ||
    !user ||
    user.role !== "seller" ||
    user.sellerStatus !== "approved"
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-5 py-10 lg:px-8">
        <Link
          href="/seller/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-700"
        >
          <ArrowLeft size={18} />
          Back to Seller Dashboard
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-emerald-600">
            SELLER DASHBOARD
          </p>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Edit Product
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Update your product information and submit it for approval.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
          {loading ? (
            <div className="flex flex-col items-center py-16">
              <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading product information...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  {success}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Product Name
                  </label>
                  <input
                    required
                    minLength={3}
                    maxLength={150}
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="Enter product name"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Price (৳)
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => handleChange("price", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Old Price (৳)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.oldPrice}
                    onChange={(e) => handleChange("oldPrice", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Condition
                  </label>
                  <select
                    required
                    value={form.condition}
                    onChange={(e) => handleChange("condition", e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Used">Used</option>
                    <option value="Good">Good</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Location
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => handleChange("location", e.target.value)}
                    placeholder="Enter location"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Product Image URL
                  </label>
                  <input
                    required
                    type="url"
                    value={form.image}
                    onChange={(e) => handleChange("image", e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />

                  {form.image && (
                    <div className="relative mt-4 h-52 w-full overflow-hidden rounded-xl bg-slate-100">
                      <Image
                        src={form.image}
                        alt="Product preview"
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 700px"
                        className="object-contain"
                      />
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Product Description
                  </label>
                  <textarea
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    value={form.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    placeholder="Describe your product..."
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                <Link
                  href="/seller/dashboard"
                  className="rounded-xl border border-slate-200 px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={saving || !form.name.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  {saving ? "Updating..." : "Update Product"}
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Package size={20} className="mt-0.5 shrink-0" />
          <p>
            After updating, your product will be deactivated and sent to
            the admin for approval again.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <Loader2 className="h-9 w-9 animate-spin text-emerald-600" />
        </main>
      }
    >
      <EditProductContent />
    </Suspense>
  );
}
