
import Link from "next/link";
import {
  ArrowRight,
  ShoppingBag,
  Store,
} from "lucide-react";

export default function CTASection() {
  return (
    <section className="bg-white px-5 py-16 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-emerald-600 px-6 py-16 text-center sm:px-12 lg:py-20">
        {/* Background Decorations */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />

        <div className="pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 rounded-full bg-emerald-500/50" />

        {/* Content */}
        <div className="relative mx-auto max-w-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur-sm">
            <ShoppingBag size={32} />
          </div>

          <h2 className="mt-7 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Ready to Give Your Items
            <br className="hidden sm:block" />
            a New Life?
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-emerald-50 sm:text-lg">
            Join our growing community. Discover amazing deals or turn
            your unused items into something valuable today.
          </p>

          {/* Buttons */}
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-emerald-700 shadow-lg transition hover:-translate-y-1 hover:bg-emerald-50 sm:w-auto"
            >
              Explore Products
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/register"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/40 bg-emerald-700/30 px-7 py-3.5 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-emerald-700/60 sm:w-auto"
            >
              <Store size={18} />
              Start Selling
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
