import Link from "next/link";
import { ArrowLeft, CreditCard, XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
          <XCircle size={42} className="text-amber-600" />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-slate-900">
          Payment Cancelled
        </h1>

        <p className="mt-3 leading-7 text-slate-500">
          You cancelled the checkout process. Your order has not been marked
          as paid. You can return to your order details and try again.
        </p>

        <Link
          href="/dashboard/orders"
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white transition hover:bg-emerald-700"
        >
          <CreditCard size={18} />
          Return to My Orders
        </Link>

        <Link
          href="/products"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-emerald-600"
        >
          <ArrowLeft size={16} />
          Continue Shopping
        </Link>
      </div>
    </main>
  );
}