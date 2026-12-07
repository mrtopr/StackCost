"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpDown, Search, Sparkles, LockOpen, ExternalLink } from "lucide-react";
import type { AiModel } from "@/lib/types";
import { buildAffiliateUrl } from "@/lib/site-config";
import { formatContextWindow, formatTokenPrice } from "@/lib/format";

interface AiModelsExplorerProps {
  models: AiModel[];
  initialQuery?: string;
}

type SortField = "qualityScore" | "inputPer1M" | "outputPer1M" | "contextWindow" | "speedTokensPerSec";

export function AiModelsExplorer({ models, initialQuery = "" }: AiModelsExplorerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [providerFilter, setProviderFilter] = useState("ALL");
  const [onlyOpenWeights, setOnlyOpenWeights] = useState(false);
  const [onlyReasoning, setOnlyReasoning] = useState(false);
  const [sortField, setSortField] = useState<SortField>("qualityScore");
  const [sortAsc, setSortAsc] = useState(false);

  const providers = useMemo(
    () => ["ALL", ...Array.from(new Set(models.map((m) => m.provider)))],
    [models]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...models]
      .filter((m) => {
        if (providerFilter !== "ALL" && m.provider !== providerFilter) return false;
        if (onlyOpenWeights && !m.openWeights) return false;
        if (onlyReasoning && !m.reasoning) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.provider.toLowerCase().includes(q) ||
          m.summary.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const diff = a[sortField] - b[sortField];
        return sortAsc ? diff : -diff;
      });
  }, [models, query, providerFilter, onlyOpenWeights, onlyReasoning, sortField, sortAsc]);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortAsc((v) => !v);
    } else {
      setSortField(field);
      setSortAsc(field === "inputPer1M" || field === "outputPer1M");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a7367]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter models (e.g., Gemini, DeepSeek, Claude, coding)..."
            className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] py-2 pl-9 pr-4 text-sm text-[#181715] placeholder-[#8b8478] focus:border-[#14532d] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            aria-label="Filter by provider"
            className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-xs font-medium text-[#37352f] focus:border-[#14532d] focus:outline-none"
          >
            {providers.map((p) => (
              <option key={p} value={p}>
                {p === "ALL" ? "All Providers" : p}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyReasoning((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              onlyReasoning
                ? "border-[#14532d] bg-[#e6f2ea] text-[#14532d]"
                : "border-[#d6ccb9] bg-[#faf6ee] text-[#4a463f] hover:border-[#b5aa95]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Reasoning
          </button>

          <button
            type="button"
            onClick={() => setOnlyOpenWeights((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              onlyOpenWeights
                ? "border-[#b45309] bg-[#fef3c7] text-[#92400e]"
                : "border-[#d6ccb9] bg-[#faf6ee] text-[#4a463f] hover:border-[#b5aa95]"
            }`}
          >
            <LockOpen className="h-3.5 w-3.5" />
            Open Weights
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-[#e2d9c8] bg-[#f1ebe0] text-xs uppercase tracking-wider text-[#5c574d]">
            <tr>
              <th className="px-4 py-3.5">Model &amp; Provider</th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => toggleSort("inputPer1M")}
                  className="inline-flex items-center gap-1 hover:text-[#181715]"
                >
                  Input / 1M <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => toggleSort("outputPer1M")}
                  className="inline-flex items-center gap-1 hover:text-[#181715]"
                >
                  Output / 1M <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => toggleSort("contextWindow")}
                  className="inline-flex items-center gap-1 hover:text-[#181715]"
                >
                  Context <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => toggleSort("speedTokensPerSec")}
                  className="inline-flex items-center gap-1 hover:text-[#181715]"
                >
                  Speed <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => toggleSort("qualityScore")}
                  className="inline-flex items-center gap-1 hover:text-[#181715]"
                >
                  Index Score <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece4d5]">
            {filtered.map((m) => (
              <tr key={m.id} className="transition hover:bg-[#faf6ee]">
                <td className="px-4 py-3.5">
                  <Link
                    href={`/ai-models/${m.slug}`}
                    className="font-semibold text-[#181715] hover:text-[#14532d]"
                  >
                    {m.name}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#6b665c]">
                    <span>{m.provider}</span>
                    {m.reasoning && (
                      <span className="rounded bg-[#e6f2ea] px-1.5 py-0.5 text-[10px] font-semibold text-[#14532d]">
                        Reasoning
                      </span>
                    )}
                    {m.openWeights && (
                      <span className="rounded bg-[#fef3c7] px-1.5 py-0.5 text-[10px] font-semibold text-[#92400e]">
                        Open Weights
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold text-[#14532d]">
                  {formatTokenPrice(m.inputPer1M)}
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold text-[#92400e]">
                  {formatTokenPrice(m.outputPer1M)}
                </td>
                <td className="px-4 py-3.5 text-[#37352f]">{formatContextWindow(m.contextWindow)}</td>
                <td className="px-4 py-3.5 text-[#37352f]">{m.speedTokensPerSec} tok/s</td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-16 overflow-hidden rounded-full bg-[#e6dfd1]">
                      <div
                        className="h-full rounded-full bg-[#14532d]"
                        style={{ width: `${Math.min(100, m.qualityScore)}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-[#181715]">{m.qualityScore}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={`/ai-models/${m.slug}`}
                      className="rounded-lg border border-[#d6ccb9] bg-[#fffdf8] px-2.5 py-1 text-xs font-medium text-[#37352f] hover:border-[#14532d] hover:text-[#14532d]"
                    >
                      Details
                    </Link>
                    <a
                      href={buildAffiliateUrl(m.officialUrl, "ai-models-table")}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#e6f2ea] px-2.5 py-1 text-xs font-semibold text-[#14532d] hover:bg-[#14532d] hover:text-[#fffdf8]"
                    >
                      API <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#6b665c]">
                  No models matched your current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
