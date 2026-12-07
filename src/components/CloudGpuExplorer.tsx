"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ExternalLink, Server } from "lucide-react";
import type { GpuOffer } from "@/lib/types";
import { buildAffiliateUrl } from "@/lib/site-config";

interface CloudGpuExplorerProps {
  offers: GpuOffer[];
}

export function CloudGpuExplorer({ offers }: CloudGpuExplorerProps) {
  const [minVram, setMinVram] = useState<number>(0);
  const [providerFilter, setProviderFilter] = useState<string>("ALL");
  const [hoursPerMonth, setHoursPerMonth] = useState<number>(730);
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const providers = useMemo(
    () => ["ALL", ...Array.from(new Set(offers.map((o) => o.provider)))],
    [offers]
  );

  const filtered = useMemo(() => {
    return [...offers]
      .filter((o) => {
        if (o.vramGb < minVram) return false;
        if (providerFilter !== "ALL" && o.provider !== providerFilter) return false;
        return true;
      })
      .sort((a, b) => (sortAsc ? a.hourlyUsd - b.hourlyUsd : b.hourlyUsd - a.hourlyUsd));
  }, [offers, minVram, providerFilter, sortAsc]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5c574d]">
            <Server className="h-3.5 w-3.5 text-[#14532d]" /> Min VRAM:
          </span>
          {[0, 24, 48, 80].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setMinVram(v)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                minVram === v
                  ? "border-[#14532d] bg-[#e6f2ea] text-[#14532d]"
                  : "border-[#d6ccb9] bg-[#faf6ee] text-[#4a463f] hover:border-[#b5aa95]"
              }`}
            >
              {v === 0 ? "Any VRAM" : `${v}GB+`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value)}
            aria-label="Filter by GPU provider"
            className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-xs font-medium text-[#37352f] focus:border-[#14532d] focus:outline-none"
          >
            {providers.map((p) => (
              <option key={p} value={p}>
                {p === "ALL" ? "All Cloud Providers" : p}
              </option>
            ))}
          </select>

          <select
            value={hoursPerMonth}
            onChange={(e) => setHoursPerMonth(Number(e.target.value))}
            aria-label="Usage schedule"
            className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-xs font-medium text-[#37352f] focus:border-[#14532d] focus:outline-none"
          >
            <option value={730}>24/7 Production (730 hrs/mo)</option>
            <option value={160}>Workweek Dev (160 hrs/mo)</option>
            <option value={40}>Part-time Training (40 hrs/mo)</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-[#e2d9c8] bg-[#f1ebe0] text-xs uppercase tracking-wider text-[#5c574d]">
            <tr>
              <th className="px-4 py-3.5">GPU &amp; Specs</th>
              <th className="px-4 py-3.5">Provider</th>
              <th className="px-4 py-3.5">VRAM</th>
              <th className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => setSortAsc((v) => !v)}
                  className="inline-flex items-center gap-1 hover:text-[#181715]"
                >
                  On-Demand / hr <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-4 py-3.5">Spot / hr</th>
              <th className="px-4 py-3.5">Est. Monthly ({hoursPerMonth}h)</th>
              <th className="px-4 py-3.5 text-right">Deploy</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ece4d5]">
            {filtered.map((g) => (
              <tr key={g.id} className="transition hover:bg-[#faf6ee]">
                <td className="px-4 py-3.5">
                  <div className="font-semibold text-[#181715]">{g.gpuName}</div>
                  <div className="mt-0.5 text-xs text-[#6b665c]">
                    {g.vcpus} vCPU · {g.ramGb}GB RAM · {g.interconnect}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="font-medium text-[#181715]">{g.provider}</span>
                  <div className="text-xs text-[#6b665c]">{g.region}</div>
                </td>
                <td className="px-4 py-3.5 font-semibold text-[#14532d]">{g.vramGb} GB</td>
                <td className="px-4 py-3.5 font-mono font-semibold text-[#14532d]">
                  ${g.hourlyUsd.toFixed(2)}
                </td>
                <td className="px-4 py-3.5 font-mono text-[#4a463f]">
                  {g.spotHourlyUsd ? `$${g.spotHourlyUsd.toFixed(2)}` : "—"}
                </td>
                <td className="px-4 py-3.5 font-mono font-semibold text-[#181715]">
                  ${Math.round(g.hourlyUsd * hoursPerMonth).toLocaleString()}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <a
                    href={buildAffiliateUrl(g.affiliateUrl, "cloud-gpu-table")}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#e6f2ea] px-3 py-1.5 text-xs font-semibold text-[#14532d] transition hover:bg-[#14532d] hover:text-[#fffdf8]"
                  >
                    Rent GPU <ExternalLink className="h-3 w-3" />
                  </a>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-[#6b665c]">
                  No GPU offers matched your current VRAM or provider filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
