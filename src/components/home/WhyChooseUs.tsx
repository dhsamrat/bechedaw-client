
import {
  ShieldCheck,
  Zap,
  Users,
  ArrowRight,
} from "lucide-react";

const benefits = [
  {
    icon: ShieldCheck,
    title: "Safe & Secure",
    description:
      "Shop with confidence. We focus on creating a safe and trustworthy marketplace for every buyer and seller.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Zap,
    title: "Easy Transactions",
    description:
      "Buying and selling has never been easier. Find great deals and connect with sellers in just a few clicks.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Users,
    title: "Community Support",
    description:
      "Be part of a growing community where people help each other find value in pre-loved and new items.",
    color: "bg-blue-50 text-blue-600",
  },
];

export default function WhyChooseUs() {
  return (
    <section id="why-us" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="text-sm font-bold tracking-wider text-emerald-600 uppercase">
            Why Bechedaw
          </span>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            A Better Way to Buy & Sell
          </h2>

          <p className="mt-4 text-base leading-7 text-slate-500">
            We make buying and selling simple, convenient, and rewarding
            for everyone in the community.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid gap-8 md:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="group rounded-2xl border border-slate-100 bg-white p-8 text-center transition duration-300 hover:-translate-y-1 hover:border-emerald-100 hover:shadow-xl hover:shadow-emerald-900/5"
              >
                <div
                  className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${benefit.color} transition duration-300 group-hover:scale-110`}
                >
                  <Icon size={30} strokeWidth={1.8} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {benefit.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-500">
                  {benefit.description}
                </p>

                <div className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-emerald-600">
                  <span>Discover more</span>
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
