
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const categories = [
  "Electronics",
  "Fashion",
  "Home & Living",
  "Vehicles",
  "Sports & Outdoors",
  "Books",
  "Others",
];

export default function NewProductPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    oldPrice: "",
    category: "",
    condition: "Used",
    location: "",
    image: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const user = session?.user;
  const sellerStatus = user?.sellerStatus || "pending";

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const payload = {
      name: formData.name.trim(),
      price: Number(formData.price),
      oldPrice: Number(formData.oldPrice || 0),
      category: formData.category,
      condition: formData.condition,
      location: formData.location.trim(),
      image: formData.image.trim(),
      description: formData.description.trim(),
    };

    if (
      !payload.name ||
      !payload.category ||
      !payload.location ||
      !payload.image ||
      !payload.description
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (
      !Number.isFinite(payload.price) ||
      payload.price <= 0 ||
      !Number.isFinite(payload.oldPrice) ||
      payload.oldPrice < 0
    ) {
      setError("Please enter valid product prices.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to submit your product.",
        );
      }

      setSuccess(
        "Product submitted successfully! It is waiting for admin approval.",
      );

      setFormData({
        name: "",
        price: "",
        oldPrice: "",
        category: "",
        condition: "Used",
        location: "",
        image: "",
        description: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!user) {
    router.push("/login");
    return null;
  }

  if (user.role !== "seller") {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800">
            Access Denied
          </h2>
          <p className="mt-2 text-gray-500">
            Only sellers can access this page.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-white"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (sellerStatus !== "approved") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl">
            !
          </div>

          <h2 className="mt-5 text-2xl font-bold text-gray-900">
            Seller Approval Required
          </h2>

          <p className="mt-3 text-gray-500">
            Your seller account must be approved by an admin before
            you can submit products.
          </p>

          <p className="mt-4 font-semibold capitalize text-amber-600">
            Current Status: {sellerStatus}
          </p>

          <Link
            href="/seller/dashboard"
            className="mt-6 inline-block rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700"
          >
            Back to Seller Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/seller/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800"
        >
          ← Back to Seller Dashboard
        </Link>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
              Seller Center
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Add New Product
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Provide accurate information about the product you
              want to sell.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Product Name *
              </label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={150}
                placeholder="e.g. Samsung Galaxy S24"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Selling Price (৳) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="15000"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Old Price (৳)
                </label>
                <input
                  type="number"
                  name="oldPrice"
                  value={formData.oldPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="18000"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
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
                  Product Condition *
                </label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                >
                  <option value="New">New</option>
                  <option value="Like New">Like New</option>
                  <option value="Used">Used</option>
                  <option value="Refurbished">Refurbished</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Location *
              </label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                placeholder="e.g. Chattogram, Bangladesh"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Product Image URL *
              </label>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleChange}
                required
                placeholder="https://example.com/product-image.jpg"
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              />
              <p className="mt-2 text-xs text-slate-400">
                Enter a publicly accessible image URL.
              </p>
            </div>

            {formData.image && (
              <div>
                <p className="mb-2 text-sm font-medium text-slate-600">
                  Image Preview
                </p>
                <img
                  src={formData.image}
                  alt="Product preview"
                  className="h-48 w-full rounded-xl border border-slate-200 object-contain"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Product Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                placeholder="Describe your product, its features and condition..."
                className="w-full resize-y rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              Your product will be submitted for admin approval.
              It will not appear publicly until it is approved.
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-600 px-6 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting Product..." : "Submit Product"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
