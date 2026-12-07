import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <div className="rounded-3xl border border-[#e2d9c8] bg-[#fffdf8] p-8 shadow-sm sm:p-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e6f2ea] text-[#14532d]">
          <Compass className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#14532d]">
          404 · Page Not Found
        </p>
        <h1 className="font-editorial mt-2 text-3xl font-bold text-[#181715]">
          We couldn&apos;t find that cost index page
        </h1>
        <p className="mt-3 text-sm text-[#4a463f]">
          The model, guide, or comparison URL may have moved or is not in our current index.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532d] px-4 py-2.5 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <Link
            href="/ai-models"
            className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-4 py-2.5 text-xs font-semibold text-[#181715] hover:border-[#14532d]"
          >
            AI Model Pricing
          </Link>
          <Link
            href="/calculators"
            className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-4 py-2.5 text-xs font-semibold text-[#181715] hover:border-[#14532d]"
          >
            ROI Calculators
          </Link>
        </div>
      </div>
    </div>
  );
}
