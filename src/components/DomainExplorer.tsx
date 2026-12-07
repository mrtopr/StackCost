"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, Globe } from "lucide-react";
import type { DomainPricingRow } from "@/lib/types";
import { buildAffiliateUrl } from "@/lib/site-config";

interface DomainExplorerProps {
  rows: DomainPricingRow[];
}

const TLDS: Array<DomainPricingRow["tld"] | "ALL"> = ["ALL", ".com", ".ai", ".dev", ".io", ".co"];

export function DomainExplorer({ rows }: DomainExplorerProps) {
  const [selectedTld, setSelectedTld] = useState<DomainPricingRow["tld"] | "ALL">(".com");
  const [years, setYears] = useState<number>(5);

  const filtered = useMemo(() => {
    return [...rows]
      .filter((r) => (selectedTld === "ALL" ? true : r.tld === selectedTld))
      .map((r) => ({
        ...r,
        totalMultiYear: r.firstYearUsd + Math.max(0, years - 1) * r.renewalUsd,
      }))
      .sort((a, b) => a.totalMultiYear - b.totalMultiYear);
  }, [rows, selectedTld, years]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5c574d]">
            <Globe className="h-3.5 w-3.5 text-[#14532d]" /> Extension:
          </span>
          {TLDS.map((tld) => (
            <button
              key={tld}
              type="button"
              onClick={() => setSelectedTld(tld)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                selectedTld === tld
                  ? "border-[#14532d] bg-[#e6f2ea] text-[#14532d]"
                  : "border-[#d6ccb9] bg-[#faf6ee] text-[#4a463f] hover:border-[#b5aa95]"
              }`}
            >
              {tld === "ALL" ? "All TLDs" : tld}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="domain-years" className="text-xs font-medium text-[#5c574d]">
            Total Cost Horizon:
          </label>
          <select
            id="domain-years"
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-1.5 text-xs font-medium text-[#37352f] focus:border-[#14532d] focus:outline-none"
          >
            <option value={1}>1 Year</option>
            <option value={3}>3 Years</option>
            <option value={5}>5 Years (Recommended)</option>
            <option value={10}>10 Years</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-[#e2d9c8] bg-[#f1ebe0] text-xs uppercase tracking-wider text-[#5c574d]">
            <tr>
              <th className="px-4 py-3.5">Registrar</th>
              <th className="px-4 py-3.5">TLD</th>
              <th className="px-4 py-3.5">Year 1</th>
              <th className="px-4 py-3.5">Renewal / yr</th>
              <th className="px-4 py-3.5">{years}-Year Total</th>
              <th className="px-4 py-3.5">WHOIS Privacy</th>
              <th className="px-4 py-3.5 text-right">Visit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece4d5]">
            {filtered.map((row, idx) => (
              <tr key={row.id} className="transition hover:bg-[#faf6ee]">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2 font-semibold text-[#181715]">
                    {row.registrar}
                    {idx === 0 && selectedTld !== "ALL" && (
                      <span className="rounded bg-[#e6f2ea] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#14532d]">
                        Lowest {years}Y Cost
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#6b665c]">{row.notes}</p>
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold text-[#14532d]">{row.tld}</td>
                <td className="px-4 py-3.5 font-mono text-[#37352f]">
                  ${row.firstYearUsd.toFixed(2)}
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold text-[#b45309]">
                  ${row.renewalUsd.toFixed(2)}
                </td>
                <td className="px-4 py-3.5 font-mono font-bold text-[#14532d]">
                  ${row.totalMultiYear.toFixed(2)}
                </td>
                <td className="px-4 py-3.5">
                  {row.whoisPrivacyFree ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532d]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Free
                    </span>
                  ) : (
                    <span className="text-xs text-[#6b665c]">Paid</span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <a
                    href={buildAffiliateUrl(row.affiliateUrl, "domain-comparison")}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#e6f2ea] px-3 py-1.5 text-xs font-semibold text-[#14532d] transition hover:bg-[#14532d] hover:text-[#fffdf8]"
                  >
                    Check Domain <ExternalLink className="h-3 w-3" />
                  </a>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#6b665c]">
                  No domain pricing rows matched the selected extension.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
