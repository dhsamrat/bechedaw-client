
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CarFront,
  Dumbbell,
  House,
  Monitor,
  Shapes,
  Shirt,
  ShoppingBag,
} from "lucide-react";

const categories = [
  {
    name: "Electronics",
    description: "Discover computers, gadgets and electronic accessories.",
    icon: Monitor,
    color: "bg-blue-50 text-blue-600",
  },
  {
    name: "Fashion",
    description: "Explore clothing, shoes and fashion accessories.",
    icon: Shirt,
    color: "bg-pink-50 text-pink-600",
  },
  {
    name: "Home & Living",
    description: "Find furniture and products for your home.",
    icon: House,
    color: "bg-amber-50 text-amber-600",
  },
  {
    name: "Vehicles",
    description: "Browse vehicles and related accessories.",
    icon: CarFront,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    name: "Sports & Outdoors",
    description: "Shop sports equipment and outdoor essentials.",
    icon: Dumbbell,
    color: "bg-green-50 text-green-600",
  },
  {
    name: "Books",
    description: "Find books, educational materials and more.",
    icon: BookOpen,
    color: "bg-purple-50 text-purple-600",
  },
  {
    name: "Others",
    description: "Explore more interesting products and great deals.",
    icon: Shapes,
    color: "bg-orange-50 text-orange-600",
  },
];

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-emerald-700 px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-emerald-200">
            Explore Bechedaw Marketplace
          </p>

          <h1 className="text-3xl font-extrabold sm:text-5xl">
            Browse All Categories
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-100 sm:text-base">
            Explore different categories, discover amazing products
            and find the best deals from your community.
          </p>

          <Link
            href="/products"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-50"
          >
            Explore All Products
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="mb-9">
          <h2 className="text-2xl font-extrabold text-slate-900">
            All Categories
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Choose a category to discover available products.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.name}
                href={`/products?category=${encodeURIComponent(category.name)}`}
                className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color}`}
                  >
                    <Icon size={28} />
                  </div>

                  <ArrowRight
                    size={20}
                    className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                  />
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900 transition group-hover:text-emerald-700">
                  {category.name}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {category.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-emerald-600">
                  Browse Products
                  <ArrowRight size={16} />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-12 rounded-2xl bg-emerald-50 p-8 text-center">
          <ShoppingBag
            size={36}
            className="mx-auto text-emerald-600"
          />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Ready to discover great deals?
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Explore all available products in the Bechedaw marketplace.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            View All Products
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
