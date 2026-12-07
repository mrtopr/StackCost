import type { Metadata } from "next";
import { getCatalog } from "@/lib/store";
import { CalculatorsClient } from "@/components/CalculatorsClient";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Interactive AI API vs. GPU ROI, SaaS MRR & Freelance Rate Calculators",
  description:
    "Calculate whether hosted LLM APIs or self-hosted cloud GPUs save more money, project 12-month SaaS MRR & exit valuations, and compute sustainable tech consulting rates.",
  alternates: { canonical: "/calculators" },
};

export default async function CalculatorsPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string; tab?: string }>;
}) {
  const [catalog, params] = await Promise.all([getCatalog(), searchParams]);

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${SITE_CONFIG.name} Tech & SaaS ROI Calculators`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    url: `${SITE_CONFIG.url}/calculators`,
    description:
      "Interactive calculators for LLM API vs self-hosted GPU break-even, SaaS MRR/churn projections, and freelance developer rates.",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={appSchema} />

      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
          Interactive Engineering &amp; Business Tools
        </span>
        <h1 className="font-editorial mt-1 text-3xl font-bold text-[#181715]">
          AI, Cloud &amp; SaaS ROI Calculators
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4a463f]">
          Backed directly by our live model and GPU pricing catalog. Simulate token spend,
          break-even GPU volume, SaaS growth curves, and consulting rates.
        </p>
      </div>

      <AdSlot variant="leaderboard" />

      <CalculatorsClient
        models={catalog.aiModels}
        gpuOffers={catalog.gpuOffers}
        initialModelSlug={params.model}
        initialTab={params.tab}
      />

      <section className="mt-12 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-5 shadow-sm">
          <h2 className="font-editorial text-base font-bold text-[#181715]">
            API vs. GPU Break-Even Formula
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#4f4b43]">
            Compares 30-day token spend (input + output rates per 1M tokens) against 730 hours/month
            of dedicated cloud GPU rental. Remember to factor in engineering ops time when
            self-hosting.
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-5 shadow-sm">
          <h2 className="font-editorial text-base font-bold text-[#181715]">
            SaaS MRR &amp; Exit Benchmarks
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#4f4b43]">
            Micro-SaaS businesses typically trade around 3.5x–6x ARR depending on churn, net revenue
            retention, organic SEO moat, and founder support hours.
          </p>
        </div>
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-5 shadow-sm">
          <h2 className="font-editorial text-base font-bold text-[#181715]">
            Sustainable Freelance Rates
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#4f4b43]">
            Full-time solo consultants usually bill 22–28 hours per week after sales, admin, and
            non-billable engineering prep—pricing off a 40-hour week underprices your rate by ~35%.
          </p>
        </div>
      </section>
    </div>
  );
}
