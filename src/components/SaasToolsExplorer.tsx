"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, ExternalLink, Search, X } from "lucide-react";
import type { SaasTool } from "@/lib/types";
import { buildAffiliateUrl } from "@/lib/site-config";

interface SaasToolsExplorerProps {
  tools: SaasTool[];
}

export function SaasToolsExplorer({ tools }: SaasToolsExplorerProps) {
  const [category, setCategory] = useState("ALL");
  const [query, setQuery] = useState("");
  const [onlyFreeTier, setOnlyFreeTier] = useState(false);

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(tools.map((t) => t.category)))],
    [tools]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((t) => {
      if (category !== "ALL" && t.category !== category) return false;
      if (onlyFreeTier) {
        const ft = t.freeTier.toLowerCase();
        const hasPermanentFreeTier =
          t.startingPriceUsd === 0 ||
          (ft.includes("free") && !ft.includes("free trial"));
        if (!hasPermanentFreeTier) {
          return false;
        }
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.alternatives.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [tools, category, query, onlyFreeTier]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a7367]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SaaS tools or alternatives (e.g., Supabase, Auth, Analytics)..."
              className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] py-2 pl-9 pr-4 text-sm text-[#181715] placeholder-[#8b8478] focus:border-[#14532d] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setOnlyFreeTier((v) => !v)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              onlyFreeTier
                ? "border-[#14532d] bg-[#e6f2ea] text-[#14532d]"
                : "border-[#d6ccb9] bg-[#faf6ee] text-[#4a463f] hover:border-[#b5aa95]"
            }`}
          >
            Has Free Tier
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? "border-[#14532d] bg-[#14532d] text-[#fffdf8]"
                  : "border-[#d6ccb9] bg-[#faf6ee] text-[#4a463f] hover:border-[#14532d]"
              }`}
            >
              {cat === "ALL" ? `All (${tools.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((tool) => (
          <article
            key={tool.id}
            className="flex flex-col justify-between rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-md bg-[#e6f2ea] px-2 py-0.5 text-[11px] font-semibold text-[#14532d]">
                    {tool.category}
                  </span>
                  <h2 className="font-editorial mt-2 text-xl font-bold text-[#181715]">
                    <Link href={`/saas-tools/${tool.slug}`} className="hover:text-[#14532d]">
                      {tool.name}
                    </Link>
                  </h2>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-bold text-[#14532d]">
                    {tool.startingPriceUsd === 0 ? "$0" : `$${tool.startingPriceUsd}`}
                  </div>
                  <div className="text-[11px] text-[#6b665c]">{tool.billingUnit}</div>
                </div>
              </div>

              <p className="mt-2 text-sm text-[#37352f]">{tool.tagline}</p>

              <div className="mt-4 rounded-xl border border-[#e2d9c8] bg-[#faf6ee] px-3.5 py-2.5 text-xs text-[#37352f]">
                <strong className="text-[#14532d]">Free tier:</strong> {tool.freeTier}
              </div>

              <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                <div>
                  <div className="font-semibold text-[#14532d]">Pros</div>
                  <ul className="mt-1.5 space-y-1 text-[#37352f]">
                    {tool.pros.slice(0, 2).map((p) => (
                      <li key={p} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803d]" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-semibold text-[#b45309]">Watch-outs</div>
                  <ul className="mt-1.5 space-y-1 text-[#5c574d]">
                    {tool.cons.slice(0, 2).map((c) => (
                      <li key={c} className="flex items-start gap-1.5">
                        <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b45309]" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#ece4d5] pt-4">
              <Link
                href={`/saas-tools/${tool.slug}`}
                className="text-xs font-semibold text-[#14532d] hover:underline"
              >
                Full pricing &amp; alternatives →
              </Link>
              <a
                href={buildAffiliateUrl(tool.affiliateUrl, `saas-${tool.slug}`)}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-[#e6f2ea] px-3 py-1.5 text-xs font-semibold text-[#14532d] hover:bg-[#14532d] hover:text-[#fffdf8]"
              >
                Visit {tool.name} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-8 text-center text-sm text-[#6b665c] md:col-span-2">
            No SaaS tools matched your filter criteria.
          </div>
        )}
      </div>
    </div>
  );
}
