
import Link from "next/link";
import {
  Smartphone,
  Car,
  House,
  Armchair,
  Shirt,
  Bike,
  Laptop,
  Headphones,
  ArrowUpRight,
} from "lucide-react";

const categories = [
  {
    name: "Electronics",
    icon: Smartphone,
    description: "Phones, gadgets & more",
    color: "bg-blue-50 text-blue-600",
  },
  {
    name: "Vehicles",
    icon: Car,
    description: "Cars & motor vehicles",
    color: "bg-orange-50 text-orange-600",
  },
  {
    name: "Property",
    icon: House,
    description: "Homes & apartments",
    color: "bg-purple-50 text-purple-600",
  },
  {
    name: "Home & Living",
    icon: Armchair,
    description: "Furniture & home items",
    color: "bg-amber-50 text-amber-600",
  },
  {
    name: "Fashion",
    icon: Shirt,
    description: "Clothing & accessories",
    color: "bg-pink-50 text-pink-600",
  },
  {
    name: "Bikes",
    icon: Bike,
    description: "Bikes & cycling gear",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    name: "Computers",
    icon: Laptop,
    description: "Laptops & computers",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    name: "Accessories",
    icon: Headphones,
    description: "Everyday essentials",
    color: "bg-cyan-50 text-cyan-600",
  },
];

export default function CategorySection() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-bold tracking-wider text-emerald-600 uppercase">
              Explore Categories
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Find What You&apos;re Looking For
            </h2>

            <p className="mt-4 max-w-xl text-base leading-7 text-slate-500">
              Explore a wide range of categories and discover great deals
              from people in your community.
            </p>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 transition hover:text-emerald-700"
          >
            View All Categories
            <ArrowUpRight size={18} />
          </Link>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.name}
                href={`/categories?category=${encodeURIComponent(category.name)}`}
                className="group rounded-2xl border border-slate-100 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5 sm:p-6"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color} transition duration-300 group-hover:scale-110`}
                >
                  <Icon size={27} strokeWidth={1.8} />
                </div>

                <h3 className="mt-5 text-base font-bold text-slate-900 transition group-hover:text-emerald-600">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {category.description}
                </p>

                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-emerald-600 opacity-0 transition group-hover:opacity-100">
                  Explore
                  <ArrowUpRight size={14} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
