"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Calculator, Cpu, TrendingUp, Briefcase } from "lucide-react";
import type { AiModel, GpuOffer } from "@/lib/types";
import { formatTokenPrice } from "@/lib/format";

interface CalculatorsClientProps {
  models: AiModel[];
  gpuOffers: GpuOffer[];
  initialModelSlug?: string;
  initialTab?: string;
}

type TabKey = "llm-vs-gpu" | "saas-mrr" | "freelance-rate";

function resolveInitialTab(tab?: string): TabKey {
  if (tab === "saas-mrr" || tab === "freelance-rate" || tab === "llm-vs-gpu") {
    return tab;
  }
  return "llm-vs-gpu";
}

function clampNum(value: string, min: number, max: number, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function CalculatorsClient({
  models,
  gpuOffers,
  initialModelSlug,
  initialTab,
}: CalculatorsClientProps) {
  const [tab, setTab] = useState<TabKey>(() => resolveInitialTab(initialTab));

  const [selectedModelSlug, setSelectedModelSlug] = useState(
    () =>
      (initialModelSlug && models.some((m) => m.slug === initialModelSlug)
        ? initialModelSlug
        : models[0]?.slug) || ""
  );
  const [selectedGpuSlug, setSelectedGpuSlug] = useState(
    gpuOffers.find((g) => g.vramGb >= 80)?.slug || gpuOffers[0]?.slug || ""
  );
  const [requestsPerDay, setRequestsPerDay] = useState(10000);
  const [avgInputTokens, setAvgInputTokens] = useState(1200);
  const [avgOutputTokens, setAvgOutputTokens] = useState(400);
  const [gpuCount, setGpuCount] = useState(1);

  const selectedModel =
    models.find((m) => m.slug === selectedModelSlug) || models[0];
  const selectedGpu =
    gpuOffers.find((g) => g.slug === selectedGpuSlug) || gpuOffers[0];

  const llmCalc = useMemo(() => {
    if (!selectedModel || !selectedGpu) {
      return {
        monthlyInputM: 0,
        monthlyOutputM: 0,
        apiMonthlyUsd: 0,
        gpuMonthlyUsd: 0,
        savingsUsd: 0,
        winner: "API" as const,
        breakEvenDailyReqs: 0,
      };
    }
    const monthlyRequests = requestsPerDay * 30;
    const monthlyInputTokens = monthlyRequests * avgInputTokens;
    const monthlyOutputTokens = monthlyRequests * avgOutputTokens;

    const apiMonthlyUsd =
      (monthlyInputTokens / 1_000_000) * selectedModel.inputPer1M +
      (monthlyOutputTokens / 1_000_000) * selectedModel.outputPer1M;

    const gpuMonthlyUsd = selectedGpu.hourlyUsd * 730 * gpuCount;
    const savingsUsd = Math.abs(apiMonthlyUsd - gpuMonthlyUsd);
    const winner = apiMonthlyUsd <= gpuMonthlyUsd ? "API" : "Self-Hosted GPU";

    const costPerReqTokens =
      (avgInputTokens / 1_000_000) * selectedModel.inputPer1M +
      (avgOutputTokens / 1_000_000) * selectedModel.outputPer1M;
    const breakEvenDailyReqs =
      costPerReqTokens > 0 ? Math.ceil(gpuMonthlyUsd / (costPerReqTokens * 30)) : 0;

    return {
      monthlyInputM: monthlyInputTokens / 1_000_000,
      monthlyOutputM: monthlyOutputTokens / 1_000_000,
      apiMonthlyUsd,
      gpuMonthlyUsd,
      savingsUsd,
      winner,
      breakEvenDailyReqs,
    };
  }, [requestsPerDay, avgInputTokens, avgOutputTokens, selectedModel, selectedGpu, gpuCount]);

  const [saasPrice, setSaasPrice] = useState(29);
  const [currentCustomers, setCurrentCustomers] = useState(120);
  const [newCustomersPerMonth, setNewCustomersPerMonth] = useState(25);
  const [monthlyChurnPct, setMonthlyChurnPct] = useState(4);
  const [valuationMultiple, setValuationMultiple] = useState(4.5);

  const saasCalc = useMemo(() => {
    const churnRate = monthlyChurnPct / 100;
    const projection: { month: number; customers: number; mrr: number }[] = [];
    let cust = currentCustomers;
    for (let m = 1; m <= 12; m++) {
      cust = Math.max(0, cust * (1 - churnRate) + newCustomersPerMonth);
      projection.push({
        month: m,
        customers: Math.round(cust),
        mrr: Math.round(cust * saasPrice),
      });
    }
    const currentMrr = currentCustomers * saasPrice;
    const month12Mrr = projection[projection.length - 1]?.mrr || 0;
    const arr12 = month12Mrr * 12;
    const ltv = churnRate > 0 ? saasPrice / churnRate : saasPrice * 36;
    const estValuation = Math.round(arr12 * valuationMultiple);

    return { currentMrr, month12Mrr, arr12, ltv, estValuation, projection };
  }, [saasPrice, currentCustomers, newCustomersPerMonth, monthlyChurnPct, valuationMultiple]);

  const [targetNetAnnual, setTargetNetAnnual] = useState(95000);
  const [taxRatePct, setTaxRatePct] = useState(25);
  const [annualExpenses, setAnnualExpenses] = useState(6000);
  const [billableHoursPerWeek, setBillableHoursPerWeek] = useState(26);
  const [workingWeeksPerYear, setWorkingWeeksPerYear] = useState(48);

  const rateCalc = useMemo(() => {
    const taxFactor = Math.max(0.1, 1 - taxRatePct / 100);
    const grossNeeded = targetNetAnnual / taxFactor + annualExpenses;
    const totalBillableHours = Math.max(100, billableHoursPerWeek * workingWeeksPerYear);
    const minHourly = grossNeeded / totalBillableHours;
    const dayRate = minHourly * 8;
    const monthlyRetainer = grossNeeded / 12;
    return { grossNeeded, totalBillableHours, minHourly, dayRate, monthlyRetainer };
  }, [targetNetAnnual, taxRatePct, annualExpenses, billableHoursPerWeek, workingWeeksPerYear]);

  const maxProjectedMrr = Math.max(1, ...saasCalc.projection.map((p) => p.mrr));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("llm-vs-gpu")}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            tab === "llm-vs-gpu"
              ? "border-[#14532d] bg-[#14532d] text-[#fffdf8]"
              : "border-[#d6ccb9] bg-[#fffdf8] text-[#37352f] hover:border-[#14532d]"
          }`}
        >
          <Cpu className="h-4 w-4" />
          LLM API vs. GPU ROI
        </button>
        <button
          type="button"
          onClick={() => setTab("saas-mrr")}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            tab === "saas-mrr"
              ? "border-[#14532d] bg-[#14532d] text-[#fffdf8]"
              : "border-[#d6ccb9] bg-[#fffdf8] text-[#37352f] hover:border-[#14532d]"
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          SaaS MRR &amp; Valuation
        </button>
        <button
          type="button"
          onClick={() => setTab("freelance-rate")}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
            tab === "freelance-rate"
              ? "border-[#14532d] bg-[#14532d] text-[#fffdf8]"
              : "border-[#d6ccb9] bg-[#fffdf8] text-[#37352f] hover:border-[#14532d]"
          }`}
        >
          <Briefcase className="h-4 w-4" />
          Tech Freelancer Rate &amp; Tax
        </button>
      </div>

      {tab === "llm-vs-gpu" && selectedModel && selectedGpu && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-6">
            <h2 className="font-editorial flex items-center gap-2 text-lg font-bold text-[#181715]">
              <Calculator className="h-5 w-5 text-[#14532d]" />
              Workload Parameters
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#5c574d]">
                  AI Model (Live Pricing)
                </label>
                <select
                  value={selectedModel.slug}
                  onChange={(e) => setSelectedModelSlug(e.target.value)}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715] focus:border-[#14532d] focus:outline-none"
                >
                  {models.map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.name} ({formatTokenPrice(m.inputPer1M)}/{formatTokenPrice(m.outputPer1M)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#5c574d]">
                  Dedicated Cloud GPU (24/7)
                </label>
                <select
                  value={selectedGpu.slug}
                  onChange={(e) => setSelectedGpuSlug(e.target.value)}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715] focus:border-[#14532d] focus:outline-none"
                >
                  {gpuOffers.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.gpuName} — {g.provider} (${g.hourlyUsd.toFixed(2)}/hr)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#5c574d]">Daily Requests</span>
                <span className="font-mono font-semibold text-[#14532d]">
                  {requestsPerDay.toLocaleString()} / day
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={250000}
                step={500}
                value={requestsPerDay}
                onChange={(e) => setRequestsPerDay(Number(e.target.value))}
                className="mt-2 w-full accent-[#14532d]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">Avg Input Tokens</label>
                <input
                  type="number"
                  min={50}
                  max={100000}
                  value={avgInputTokens}
                  onChange={(e) => setAvgInputTokens(clampNum(e.target.value, 1, 1000000, 1200))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">Avg Output Tokens</label>
                <input
                  type="number"
                  min={20}
                  max={32000}
                  value={avgOutputTokens}
                  onChange={(e) => setAvgOutputTokens(clampNum(e.target.value, 1, 128000, 400))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">GPU Nodes</label>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={gpuCount}
                  onChange={(e) => setGpuCount(clampNum(e.target.value, 1, 64, 1))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-6">
            <div>
              <div className="inline-block rounded-full bg-[#e6f2ea] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#14532d]">
                Recommendation: {llmCalc.winner} Saves ${Math.round(llmCalc.savingsUsd).toLocaleString()}/mo
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
                  <div className="text-xs text-[#5c574d]">Hosted API Monthly Cost</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#92400e]">
                    ${llmCalc.apiMonthlyUsd.toFixed(2)}
                  </div>
                  <div className="mt-1 text-xs text-[#6b665c]">
                    {llmCalc.monthlyInputM.toFixed(1)}M in + {llmCalc.monthlyOutputM.toFixed(1)}M out tokens
                  </div>
                </div>
                <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
                  <div className="text-xs text-[#5c574d]">Dedicated GPU Monthly Cost</div>
                  <div className="mt-1 font-mono text-2xl font-bold text-[#14532d]">
                    ${llmCalc.gpuMonthlyUsd.toFixed(2)}
                  </div>
                  <div className="mt-1 text-xs text-[#6b665c]">
                    {gpuCount}x {selectedGpu.gpuName} @ ${selectedGpu.hourlyUsd.toFixed(2)}/hr
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[#e2d9c8] bg-[#f4efe4] p-4 text-sm text-[#37352f]">
                <strong className="text-[#181715]">Break-even volume:</strong> Self-hosting becomes
                cheaper than <span className="font-semibold text-[#14532d]">{selectedModel.name}</span> API above{" "}
                <span className="font-mono font-bold text-[#14532d]">
                  {llmCalc.breakEvenDailyReqs.toLocaleString()} requests/day
                </span>{" "}
                (assuming your selected model fits in {selectedGpu.vramGb * gpuCount}GB VRAM).
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/ai-models/${selectedModel.slug}`}
                className="rounded-xl border border-[#d6ccb9] bg-[#fffdf8] px-3.5 py-2 text-xs font-semibold text-[#37352f] hover:border-[#14532d]"
              >
                Inspect {selectedModel.name} Specs
              </Link>
              <Link
                href="/cloud-gpu"
                className="rounded-xl bg-[#14532d] px-3.5 py-2 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
              >
                Compare All Cloud GPUs
              </Link>
            </div>
          </div>
        </div>
      )}

      {tab === "saas-mrr" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-5">
            <h2 className="font-editorial text-lg font-bold text-[#181715]">
              SaaS Growth Assumptions
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">Monthly Price ($)</label>
                <input
                  type="number"
                  min={1}
                  value={saasPrice}
                  onChange={(e) => setSaasPrice(clampNum(e.target.value, 1, 100000, 29))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">Active Customers</label>
                <input
                  type="number"
                  min={0}
                  value={currentCustomers}
                  onChange={(e) => setCurrentCustomers(clampNum(e.target.value, 0, 10000000, 120))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">New Customers / mo</label>
                <input
                  type="number"
                  min={0}
                  value={newCustomersPerMonth}
                  onChange={(e) => setNewCustomersPerMonth(clampNum(e.target.value, 0, 1000000, 25))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">Monthly Churn (%)</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  value={monthlyChurnPct}
                  onChange={(e) => setMonthlyChurnPct(clampNum(e.target.value, 0, 90, 4))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#5c574d]">Exit Valuation Multiple (x ARR)</span>
                <span className="font-mono font-semibold text-[#14532d]">
                  {valuationMultiple.toFixed(1)}x ARR
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={8}
                step={0.5}
                value={valuationMultiple}
                onChange={(e) => setValuationMultiple(Number(e.target.value))}
                className="mt-2 w-full accent-[#14532d]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-3">
                <div className="text-[11px] text-[#5c574d]">Current MRR</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#181715]">
                  ${saasCalc.currentMrr.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-3">
                <div className="text-[11px] text-[#5c574d]">Month 12 MRR</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#14532d]">
                  ${saasCalc.month12Mrr.toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-3">
                <div className="text-[11px] text-[#5c574d]">Customer LTV</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#181715]">
                  ${Math.round(saasCalc.ltv).toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-3">
                <div className="text-[11px] text-[#5c574d]">Est. Exit Value</div>
                <div className="mt-1 font-mono text-lg font-bold text-[#b45309]">
                  ${saasCalc.estValuation.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 text-xs font-medium text-[#5c574d]">
                12-Month MRR Trajectory
              </div>
              <div className="flex h-36 items-end gap-2 rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
                {saasCalc.projection.map((point) => (
                  <div
                    key={point.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                    title={`Month ${point.month}: $${point.mrr.toLocaleString()} MRR (${point.customers} customers)`}
                  >
                    <div
                      className="w-full rounded-t bg-gradient-to-t from-[#14532d] to-[#22c55e] transition-all"
                      style={{
                        height: `${Math.max(8, Math.round((point.mrr / maxProjectedMrr) * 100))}%`,
                      }}
                    />
                    <span className="text-[10px] text-[#6b665c]">M{point.month}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "freelance-rate" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-6">
            <h2 className="font-editorial text-lg font-bold text-[#181715]">
              Income &amp; Overhead Targets
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">
                  Target Annual Take-Home ($)
                </label>
                <input
                  type="number"
                  min={10000}
                  step={5000}
                  value={targetNetAnnual}
                  onChange={(e) => setTargetNetAnnual(clampNum(e.target.value, 1000, 10000000, 95000))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">
                  Effective Tax Rate (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={taxRatePct}
                  onChange={(e) => setTaxRatePct(clampNum(e.target.value, 0, 80, 25))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">
                  Annual Software &amp; Cloud Costs ($)
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={annualExpenses}
                  onChange={(e) => setAnnualExpenses(clampNum(e.target.value, 0, 5000000, 6000))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#5c574d]">
                  Billable Hours / Week
                </label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={billableHoursPerWeek}
                  onChange={(e) => setBillableHoursPerWeek(clampNum(e.target.value, 1, 80, 26))}
                  className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-sm text-[#181715]"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#5c574d]">Working Weeks / Year</span>
                <span className="font-mono font-semibold text-[#b45309]">
                  {workingWeeksPerYear} weeks ({52 - workingWeeksPerYear} wks PTO)
                </span>
              </div>
              <input
                type="range"
                min={36}
                max={52}
                value={workingWeeksPerYear}
                onChange={(e) => setWorkingWeeksPerYear(Number(e.target.value))}
                className="mt-2 w-full accent-[#b45309]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-6">
            <div className="inline-block rounded-full bg-[#fef3c7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#92400e]">
              Minimum Sustainable Billing Rates
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
                <div className="text-xs text-[#5c574d]">Hourly Rate</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#b45309]">
                  ${Math.ceil(rateCalc.minHourly)}/hr
                </div>
              </div>
              <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
                <div className="text-xs text-[#5c574d]">8-Hr Day Rate</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#181715]">
                  ${Math.ceil(rateCalc.dayRate).toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
                <div className="text-xs text-[#5c574d]">Monthly Retainer</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#14532d]">
                  ${Math.ceil(rateCalc.monthlyRetainer).toLocaleString()}
                </div>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#37352f]">
              To net <strong className="text-[#181715]">${targetNetAnnual.toLocaleString()}</strong> after{" "}
              {taxRatePct}% estimated taxes and ${annualExpenses.toLocaleString()} in tools/cloud overhead across{" "}
              {rateCalc.totalBillableHours.toLocaleString()} billable hours, you need{" "}
              <strong className="text-[#14532d]">
                ${Math.round(rateCalc.grossNeeded).toLocaleString()}
              </strong>{" "}
              in annual gross revenue.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
