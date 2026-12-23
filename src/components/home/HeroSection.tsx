
import {
  Search,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

export default function HeroSection() {
  const popularTags = ["Phones", "Cars", "Furniture", "Laptops"];

  return (
    <section className="relative overflow-hidden bg-[#f4fbf7]">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-lime-200/40 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 md:py-24 lg:grid-cols-2 lg:px-8">
        {/* Hero Content */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Your community marketplace
          </div>

          <h1 className="max-w-xl text-4xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Give Your Items
            <br />
            <span className="text-emerald-600">
              A New Life.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-slate-600 sm:text-lg">
            Discover amazing deals, find what you need, and turn your unused
            items into someone else&apos;s treasure.
          </p>

          {/* Search Box */}
          <div className="mt-9 flex max-w-xl items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-emerald-900/5">
            <div className="flex flex-1 items-center gap-3 px-3">
              <Search className="shrink-0 text-slate-400" size={21} />

              <input
                type="text"
                placeholder="What are you looking for?"
                aria-label="Search products"
                className="w-full min-w-0 bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 sm:text-base"
              />
            </div>

            <button
              type="button"
              className="flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Search
              <ArrowRight size={17} />
            </button>
          </div>

          {/* Popular Searches */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-slate-500">
              Popular:
            </span>

            {popularTags.map((tag) => (
              <span
                key={tag}
                className="cursor-pointer rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:text-emerald-600"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Hero Image */}
        <div className="relative">
          <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border-[12px] border-emerald-200/50" />
          <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-lime-300/50 blur-sm" />

          <div className="relative overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl shadow-emerald-900/10">
            <img
              src="https://images.unsplash.com/photo-1531058020387-3be344556be6?w=1100&q=90"
              alt="Marketplace shopping experience"
              className="h-[350px] w-full object-cover sm:h-[440px]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />

            {/* Floating Info Card */}
            <div className="absolute bottom-6 left-6 right-6 flex items-center gap-4 rounded-2xl border border-white/30 bg-white/90 p-4 shadow-xl backdrop-blur-md">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <ShoppingBag size={24} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Discover great deals
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Buy smart. Sell easy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
