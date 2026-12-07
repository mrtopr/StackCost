import type { ReactNode } from "react";

interface LegalPageLayoutProps {
  eyebrow: string;
  title: string;
  updatedAt?: string;
  children: ReactNode;
}

export function LegalPageLayout({
  eyebrow,
  title,
  updatedAt = "December 2026",
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#e2d9c8] bg-[#fffdf8] p-7 shadow-sm sm:p-10">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
          {eyebrow}
        </span>
        <h1 className="font-editorial mt-2 text-3xl font-bold text-[#181715]">{title}</h1>
        <p className="mt-1 text-xs text-[#6b665c]">Last updated: {updatedAt}</p>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#37352f] [&_h2]:text-[#181715]">
          {children}
        </div>
      </div>
    </div>
  );
}
