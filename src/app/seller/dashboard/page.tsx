
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  UserRound,
  ShoppingCart,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const stats = [
  {
    title: "Total Products",
    value: "0",
    description: "Products you have listed",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Active Listings",
    value: "0",
    description: "Currently available products",
    icon: Store,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Total Orders",
    value: "0",
    description: "Orders received from buyers",
    icon: ShoppingBag,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Total Earnings",
    value: "৳0",
    description: "Your marketplace earnings",
    icon: DollarSign,
    color: "bg-amber-50 text-amber-600",
  },
];

export default function SellerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "seller") {
      router.replace("/");
    }
  }, [isPending, user, router]);

  if (isPending || !user || user.role !== "seller") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your seller dashboard...
          </p>
        </div>
      </main>
    );
  }

  const sellerStatus = user.sellerStatus || "pending";

  const statusInfo = {
    approved: {
      label: "Approved",
      description: "Your seller account is approved. You can start selling.",
      icon: CheckCircle,
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    rejected: {
      label: "Rejected",
      description: "Your seller application was rejected. Please contact support.",
      icon: XCircle,
      color: "bg-red-50 text-red-700 border-red-200",
    },
    pending: {
      label: "Pending Approval",
      description: "Your seller application is waiting for admin approval.",
      icon: Clock,
      color: "bg-amber-50 text-amber-700 border-amber-200",
    },
  };

  const currentStatus =
    statusInfo[sellerStatus as keyof typeof statusInfo] ||
    statusInfo.pending;

  const StatusIcon = currentStatus.icon;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {/* Welcome Section */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-emerald-600">
              SELLER DASHBOARD
            </p>

            <h1 className="text-3xl font-extrabold text-slate-900">
              Welcome back, {user.name?.split(" ")[0]}!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your products and grow your business with Bechedaw.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
          >
            <ShoppingBag size={18} />
            Visit Marketplace
          </Link>
        </section>

        {/* Seller Profile */}
        <section className="mb-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-2xl font-bold text-emerald-700">
              {user.name?.charAt(0).toUpperCase() || "S"}
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900">
                {user.name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {user.email}
              </p>

              <span className="mt-3 inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Seller Account
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <UserRound size={18} />
              <span>Seller Profile</span>
            </div>
          </div>
        </section>

        {/* Approval Status */}
        <section
          className={`mb-10 rounded-2xl border p-5 ${currentStatus.color}`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <StatusIcon size={25} />
              <div>
                <h2 className="font-bold">
                  Seller Status: {currentStatus.label}
                </h2>
                <p className="mt-1 text-sm opacity-90">
                  {currentStatus.description}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              Business Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Track your marketplace performance.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <span className="text-2xl font-extrabold text-slate-900">
                      {stat.value}
                    </span>
                  </div>

                  <h3 className="mt-5 font-bold text-slate-800">
                    {stat.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Main Content */}
        <section className="grid gap-6 lg:grid-cols-3">
          {/* Products Overview */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  My Products
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your marketplace listings.
                </p>
              </div>

              <Package size={21} className="text-slate-400" />
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 px-5 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Store size={30} />
              </div>

              <h3 className="mt-5 font-bold text-slate-800">
                No products listed yet
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                Your product listings will appear here when you start adding
                products to Bechedaw.
              </p>

              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-400">
                <AlertCircle size={16} />
                Product management coming soon
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage your seller activities.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <Plus size={19} className="text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-700">
                    Add New Product
                  </span>
                </div>
                <span className="text-xs text-slate-400">Coming soon</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <ShoppingBag size={19} className="text-blue-600" />
                  <span className="text-sm font-semibold text-slate-700">
                    Manage Orders
                  </span>
                </div>
                <span className="text-xs text-slate-400">Coming soon</span>
              </div>

              <Link
                href="/"
                className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                <div className="flex items-center gap-3">
                  <ShoppingCart size={19} className="text-purple-600" />
                  <span className="text-sm font-semibold text-slate-700">
                    Browse Marketplace
                  </span>
                </div>

                <ArrowRight size={17} className="text-slate-400" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
