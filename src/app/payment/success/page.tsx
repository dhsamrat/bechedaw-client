import Link from "next/link";
import { CheckCircle, Clock, Package } from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle size={42} className="text-emerald-600" />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-slate-900">
          Payment Submitted!
        </h1>

        <p className="mt-3 leading-7 text-slate-500">
          Thank you for your payment. Stripe is verifying your transaction.
          Your order will be confirmed automatically after the server verifies
          the payment.
        </p>

        <div className="mt-6 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-left">
          <Clock className="mt-0.5 shrink-0 text-amber-600" size={20} />
          <p className="text-sm leading-6 text-amber-800">
            Please allow a few moments for payment verification. Do not pay
            again while your payment is being processed.
          </p>
        </div>

        <Link
          href="/dashboard/orders"
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white transition hover:bg-emerald-700"
        >
          <Package size={18} />
          View My Orders
        </Link>
      </div>
    </main>
  );
}