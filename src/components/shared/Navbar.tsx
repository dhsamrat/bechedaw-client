
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Menu,
  X,
  LogOut,
  ChevronDown,
  LayoutDashboard,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const navLinks = [
  { name: "Categories", href: "/categories" },
  { name: "Explore Products", href: "/products" },
  { name: "Why Bechedaw", href: "/#why-us" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const user = session?.user;
  const role = user?.role || "user";

  const dashboard =
    role === "admin"
      ? { label: "Admin Dashboard", href: "/admin/dashboard" }
      : role === "seller"
        ? { label: "Seller Dashboard", href: "/seller/dashboard" }
        : { label: "My Dashboard", href: "/dashboard" };

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        console.error("Logout failed:", error.message);
        return;
      }

      setIsProfileOpen(false);
      setIsOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <ShoppingBag size={22} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight">
            Beche<span className="text-emerald-600">Daw</span>
            <span className="text-emerald-600">.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="transition hover:text-emerald-600"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          {!isPending &&
            (user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  aria-expanded={isProfileOpen}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 transition hover:bg-slate-50"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </div>

                  <div className="hidden text-left sm:block">
                    <p className="max-w-28 truncate text-sm font-semibold text-slate-800">
                      {user.name}
                    </p>
                    <p className="text-xs capitalize text-slate-500">
                      {role}
                    </p>
                  </div>

                  <ChevronDown size={16} className="text-slate-500" />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 top-14 z-50 w-64 rounded-xl border border-slate-100 bg-white p-3 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-3">
                      <p className="truncate font-semibold text-slate-800">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                        {role}
                      </span>
                    </div>

                    <Link
                      href={dashboard.href}
                      onClick={() => setIsProfileOpen(false)}
                      className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                    >
                      <LayoutDashboard size={17} />
                      {dashboard.label}
                    </Link>

                    <button
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <LogOut size={17} />
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
                >
                  Get Started
                </Link>
              </>
            ))}
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 sm:hidden"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-5 shadow-lg sm:hidden">
          <nav className="flex flex-col gap-4 text-sm font-medium text-slate-600">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="transition hover:text-emerald-600"
              >
                {link.name}
              </Link>
            ))}

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
              {!isPending &&
                (user ? (
                  <>
                    <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {user.email}
                        </p>
                        <p className="text-xs capitalize text-emerald-700">
                          {role}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={dashboard.href}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <LayoutDashboard size={18} />
                      {dashboard.label}
                    </Link>

                    <button
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <LogOut size={17} />
                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setIsOpen(false)}
                      className="rounded-xl border border-slate-200 px-4 py-3 text-center font-semibold"
                    >
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setIsOpen(false)}
                      className="rounded-xl bg-emerald-600 px-4 py-3 text-center font-semibold text-white"
                    >
                      Get Started
                    </Link>
                  </>
                ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
