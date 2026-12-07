"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[StackCost Error Boundary]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <div className="rounded-3xl border border-[#e2d9c8] bg-[#fffdf8] p-8 shadow-sm sm:p-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fef3c7] text-[#b45309]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-editorial mt-4 text-2xl font-bold text-[#181715]">
          Something went wrong loading this view
        </h1>
        <p className="mt-2 text-sm text-[#4a463f]">
          An unexpected error occurred while rendering this page. Please retry or return to the
          live pricing index.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#14532d] px-4 py-2.5 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-4 py-2.5 text-xs font-semibold text-[#181715] hover:border-[#14532d]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
