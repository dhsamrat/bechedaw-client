
import Link from "next/link";
import {
  Heart,
  MapPin,
  ArrowRight,
  Tag,
} from "lucide-react";

const products = [
  {
    id: 1,
    name: "iPhone 14 Pro Max",
    category: "Electronics",
    price: "৳ 85,000",
    oldPrice: "৳ 95,000",
    condition: "Like New",
    location: "Chattogram",
    image:
      "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=700&q=85",
  },
  {
    id: 2,
    name: "Modern Living Room Sofa",
    category: "Home & Living",
    price: "৳ 25,000",
    oldPrice: "৳ 32,000",
    condition: "Used",
    location: "Dhaka",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700&q=85",
  },
  {
    id: 3,
    name: "Canon EOS 200D Camera",
    category: "Electronics",
    price: "৳ 42,000",
    oldPrice: "৳ 48,000",
    condition: "Excellent",
    location: "Chattogram",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700&q=85",
  },
  {
    id: 4,
    name: "Nike Air Max Sneakers",
    category: "Fashion",
    price: "৳ 4,500",
    oldPrice: "৳ 6,000",
    condition: "Like New",
    location: "Sylhet",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=85",
  },
];

export default function FeaturedProducts() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-bold tracking-wider text-emerald-600 uppercase">
              Handpicked For You
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Featured Products
            </h2>

            <p className="mt-4 max-w-xl text-base leading-7 text-slate-500">
              Discover popular items and amazing deals from sellers in
              your community.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 transition hover:text-emerald-700"
          >
            Explore All Products
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Product Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5"
            >
              {/* Product Image */}
              <div className="relative overflow-hidden bg-slate-100">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm">
                  {product.condition}
                </span>

                <button
                  type="button"
                  aria-label={`Add ${product.name} to wishlist`}
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition hover:bg-rose-50 hover:text-rose-500"
                >
                  <Heart size={18} />
                </button>
              </div>

              {/* Product Details */}
              <div className="p-5">
                <span className="text-xs font-semibold text-emerald-600">
                  {product.category}
                </span>

                <h3 className="mt-2 line-clamp-1 text-base font-bold text-slate-900 transition group-hover:text-emerald-600">
                  {product.name}
                </h3>

                <div className="mt-4 flex items-center gap-2">
                  <span className="text-lg font-extrabold text-slate-900">
                    {product.price}
                  </span>

                  <span className="text-sm text-slate-400 line-through">
                    {product.oldPrice}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin size={14} />
                    {product.location}
                  </div>

                  <span className="flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Tag size={13} />
                    For Sale
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
