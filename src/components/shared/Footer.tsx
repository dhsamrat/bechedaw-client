"use client";
import Link from "next/link";
import {
  ShoppingBag,
  Mail,
  MapPin,
  ArrowRight,
} from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
} from "react-icons/fa";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Products", href: "/products" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
];

const usefulLinks = [
  { name: "Contact Us", href: "/contact" },
  { name: "Terms & Conditions", href: "/terms" },
  { name: "Privacy Policy", href: "/privacy" },
];

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="mb-5 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <ShoppingBag size={22} />
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-white">
                Beche<span className="text-emerald-500">Daw</span>
                <span className="text-emerald-500">.</span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-slate-400">
              Give your unused items a new life. Buy, sell, and discover
              amazing deals within your community with Bechedaw.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 transition hover:bg-emerald-600 hover:text-white"
              >
                <FaFacebookF size={17} />
              </a>

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 transition hover:bg-emerald-600 hover:text-white"
              >
                <FaInstagram size={17} />
              </a>

              <a
                href="https://x.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-sm font-bold transition hover:bg-emerald-600 hover:text-white"
              >
                𝕏
              </a>

              <a
                href="https://www.youtube.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 transition hover:bg-emerald-600 hover:text-white"
              >
                <FaYoutube size={17} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-white">
              Quick Links
            </h3>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition hover:text-emerald-400"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-white">
              Useful Links
            </h3>

            <ul className="space-y-4">
              {usefulLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition hover:text-emerald-400"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & Contact */}
          <div>
            <h3 className="mb-6 text-lg font-bold text-white">
              Stay Connected
            </h3>

            <p className="mb-5 text-sm leading-6 text-slate-400">
              Get updates about new listings and exciting deals in your
              community.
            </p>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex overflow-hidden rounded-xl border border-slate-700 bg-slate-900"
            >
              <input
                type="email"
                placeholder="Your email address"
                aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              />

              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="flex items-center justify-center bg-emerald-600 px-4 text-white transition hover:bg-emerald-700"
              >
                <ArrowRight size={19} />
              </button>
            </form>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Mail size={17} className="text-emerald-500" />
                <Link
                  href="/contact"
                  className="transition hover:text-emerald-400"
                >
                  Get in touch
                </Link>
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-400">
                <MapPin size={17} className="text-emerald-500" />
                <span>Connecting local communities</span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-7 text-center sm:flex-row">
          <p className="text-sm text-slate-500">
            © 2026 Bechedaw.com. All rights reserved.
          </p>

          <p className="text-sm text-slate-500">
            Buy Smart. Sell Easy. Live Better.
          </p>
        </div>
      </div>
    </footer>
  );
}
