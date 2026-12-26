
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Home,
  Search,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[85vh] items-center justify-center bg-slate-50 px-5 py-16">
      <div className="mx-auto w-full max-w-2xl text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600">
          <AlertCircle size={52} strokeWidth={1.6} />
        </div>

        <p className="mt-8 text-sm font-bold uppercase tracking-[0.25em] text-emerald-600">
          Page Not Found
        </p>

        <h1 className="mt-3 text-7xl font-black tracking-tight text-slate-900 sm:text-9xl">
          404
        </h1>

        <h2 className="mt-5 text-2xl font-extrabold text-slate-800 sm:text-3xl">
          Oops! This page is missing.
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
          The page you are looking for may have been removed,
          renamed, or is temporarily unavailable.
          Lets help you find your way back to Bechedaw.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-bold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
          >
            <Search size={18} />
            Explore Products
          </Link>
        </div>

        <div className="mt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-emerald-600"
          >
            <ArrowLeft size={15} />
            Return to the previous experience
          </Link>
        </div>

        <div className="mt-14 border-t border-slate-200 pt-6">
          <p className="text-xs font-medium tracking-wide text-slate-400">
           © 2026 Bechedaw. All rights reserved.
          </p>
        </div>
      </div>
    </main>
  );
}
