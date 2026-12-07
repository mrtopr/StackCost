import { Loader2 } from "lucide-react";

interface PageSkeletonProps {
  variant?: "dashboard" | "table" | "cards" | "calculator";
  label?: string;
}

export function PageSkeleton({
  variant = "dashboard",
  label = "Loading live cost index...",
}: PageSkeletonProps) {
  return (
    <div
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-live="polite"
    >
      {/* Top status badge with spinning loader */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#cfe0d5] bg-[#e6f2ea] px-3 py-1 text-xs font-semibold text-[#14532d]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>{label}</span>
          </div>
          <div className="h-8 w-64 animate-pulse rounded-xl bg-[#e6dfd1] sm:w-96" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-[#ece5d8] sm:w-[30rem]" />
        </div>
        <div className="hidden h-10 w-40 animate-pulse rounded-xl bg-[#e6dfd1] sm:block" />
      </div>

      {/* Reserved ad slot skeleton */}
      <div className="my-6 h-[90px] w-full animate-pulse rounded-xl border border-dashed border-[#d4cab7] bg-[#f3ede1]" />

      {variant === "table" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-4 shadow-sm">
            <div className="h-9 flex-1 min-w-[200px] animate-pulse rounded-xl bg-[#efe9dc]" />
            <div className="h-9 w-32 animate-pulse rounded-xl bg-[#efe9dc]" />
            <div className="h-9 w-28 animate-pulse rounded-xl bg-[#efe9dc]" />
          </div>
          <div className="overflow-hidden rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm">
            <div className="h-11 border-b border-[#e2d9c8] bg-[#f1ebe0]" />
            <div className="divide-y divide-[#ece4d5]">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-4 px-4 py-4">
                  <div className="space-y-2">
                    <div className="h-4 w-44 animate-pulse rounded bg-[#e6dfd1]" />
                    <div className="h-3 w-28 animate-pulse rounded bg-[#efe9dc]" />
                  </div>
                  <div className="h-4 w-16 animate-pulse rounded bg-[#e6dfd1]" />
                  <div className="h-4 w-16 animate-pulse rounded bg-[#e6dfd1]" />
                  <div className="hidden h-4 w-20 animate-pulse rounded bg-[#efe9dc] sm:block" />
                  <div className="h-7 w-20 animate-pulse rounded-lg bg-[#e6f2ea]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {variant === "cards" && (
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm"
            >
              <div className="flex justify-between">
                <div className="h-5 w-20 animate-pulse rounded-md bg-[#e6f2ea]" />
                <div className="h-4 w-24 animate-pulse rounded bg-[#efe9dc]" />
              </div>
              <div className="mt-4 h-6 w-3/4 animate-pulse rounded bg-[#e6dfd1]" />
              <div className="mt-3 space-y-2">
                <div className="h-3.5 w-full animate-pulse rounded bg-[#efe9dc]" />
                <div className="h-3.5 w-5/6 animate-pulse rounded bg-[#efe9dc]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {variant === "calculator" && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <div className="h-10 w-44 animate-pulse rounded-xl bg-[#e6dfd1]" />
            <div className="h-10 w-44 animate-pulse rounded-xl bg-[#efe9dc]" />
            <div className="h-10 w-48 animate-pulse rounded-xl bg-[#efe9dc]" />
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-72 animate-pulse rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] lg:col-span-6" />
            <div className="h-72 animate-pulse rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] lg:col-span-6" />
          </div>
        </div>
      )}

      {variant === "dashboard" && (
        <div className="space-y-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-4"
              />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-72 animate-pulse rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] lg:col-span-7" />
            <div className="h-72 animate-pulse rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] lg:col-span-5" />
          </div>
        </div>
      )}
    </div>
  );
}
