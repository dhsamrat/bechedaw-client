
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  UserRound,
  ShieldCheck,
  Clock,
  ArrowRight,
  UserCog,
  ClipboardList,
  BarChart3,
  AlertCircle,
  Settings,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const stats = [
  {
    title: "Total Users",
    value: "0",
    description: "Registered marketplace users",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Total Sellers",
    value: "0",
    description: "Registered seller accounts",
    icon: Store,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Total Products",
    value: "0",
    description: "Marketplace product listings",
    icon: Package,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Total Orders",
    value: "0",
    description: "Customer purchase orders",
    icon: ShoppingBag,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Pending Applications",
    value: "0",
    description: "Seller approvals waiting",
    icon: Clock,
    color: "bg-orange-50 text-orange-600",
  },
  {
    title: "Total Revenue",
    value: "৳0",
    description: "Marketplace revenue",
    icon: DollarSign,
    color: "bg-rose-50 text-rose-600",
  },
];

const managementItems = [
  {
    title: "Manage Users",
    description: "View and manage registered users.",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Manage Sellers",
    description: "Review seller accounts and applications.",
    icon: Store,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Manage Products",
    description: "Review and manage product listings.",
    icon: Package,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Manage Orders",
    description: "Monitor marketplace transactions.",
    icon: ShoppingBag,
    color: "bg-amber-50 text-amber-600",
  },
];

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "admin") {
      router.replace("/");
    }
  }, [isPending, user, router]);

  if (isPending || !user || user.role !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading admin dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
        {/* Welcome Section */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-emerald-600">
              ADMINISTRATION PANEL
            </p>

            <h1 className="text-3xl font-extrabold text-slate-900">
              Welcome back, {user.name?.split(" ")[0]}!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your marketplace and monitor Bechedaw activities.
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

        {/* Admin Profile */}
        <section className="mb-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-2xl font-bold text-emerald-700">
              {user.name?.charAt(0).toUpperCase() || "A"}
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900">
                {user.name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {user.email}
              </p>

              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <ShieldCheck size={14} />
                Administrator
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <UserRound size={18} />
              <span>Admin Account</span>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              Marketplace Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Monitor your marketplace performance at a glance.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

        {/* Management Section */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              Marketplace Management
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage different areas of your marketplace.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {managementItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold text-slate-800">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {item.description}
                      </p>

                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
                        <AlertCircle size={14} />
                        Management module coming soon
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Admin Quick Actions */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ClipboardList size={22} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Seller Applications
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Review and approve seller requests.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-slate-50 px-5 py-8 text-center">
              <Clock size={30} className="mx-auto text-amber-500" />

              <h3 className="mt-3 font-bold text-slate-800">
                No application data available
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Seller application management will appear here.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <BarChart3 size={22} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Quick Actions
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Administrative shortcuts.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <UserCog size={19} className="text-blue-600" />
                  <span className="text-sm font-semibold text-slate-700">
                    User Management
                  </span>
                </div>

                <span className="text-xs text-slate-400">
                  Coming soon
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <Store size={19} className="text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-700">
                    Seller Approvals
                  </span>
                </div>

                <span className="text-xs text-slate-400">
                  Coming soon
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <Settings size={19} className="text-purple-600" />
                  <span className="text-sm font-semibold text-slate-700">
                    Marketplace Settings
                  </span>
                </div>

                <span className="text-xs text-slate-400">
                  Coming soon
                </span>
              </div>

              <Link
                href="/"
                className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
              >
                <span className="text-sm font-semibold text-slate-700">
                  View Marketplace
                </span>

                <ArrowRight size={17} className="text-slate-400" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
