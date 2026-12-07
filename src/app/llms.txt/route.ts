import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/site-config";
import { getCatalog, getPopularComparisonPairs, getUpdates } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const [catalog, updates, pairs] = await Promise.all([
    getCatalog(),
    getUpdates(),
    getPopularComparisonPairs(),
  ]);

  const topModels = [...catalog.aiModels]
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .slice(0, 8)
    .map(
      (m) =>
        `- [${m.name} (${m.provider})](${SITE_CONFIG.url}/ai-models/${m.slug}): $${m.inputPer1M}/1M input, $${m.outputPer1M}/1M output, ${Math.round(m.contextWindow / 1000)}K context`
    )
    .join("\n");

  const topGpus = [...catalog.gpuOffers]
    .sort((a, b) => a.hourlyUsd - b.hourlyUsd)
    .slice(0, 5)
    .map(
      (g) =>
        `- ${g.gpuName} on ${g.provider}: $${g.hourlyUsd.toFixed(2)}/hr (${g.vramGb}GB VRAM)`
    )
    .join("\n");

  const topPairs = pairs
    .slice(0, 6)
    .map(
      (p) =>
        `- [${p.modelA.name} vs ${p.modelB.name}](${SITE_CONFIG.url}/compare/${p.slug})`
    )
    .join("\n");

  const recentUpdates = updates
    .slice(0, 15)
    .map((u) => `- [${u.title}](${SITE_CONFIG.url}/blog/${u.slug}) [${u.category}] (${u.publishedAt.slice(0, 10)})`)
    .join("\n");

  const body = `# ${SITE_CONFIG.name}

> ${SITE_CONFIG.tagline}. ${SITE_CONFIG.description}
> Last synced: ${catalog.lastSyncedAt}

## Primary Sections
- [AI Model API Pricing & Benchmarks](${SITE_CONFIG.url}/ai-models): Live per-1M-token input/output pricing, context limits, and speed scores.
- [Cloud GPU & Compute Price Tracker](${SITE_CONFIG.url}/cloud-gpu): Hourly and spot GPU rental rates across RunPod, Lambda, Vast.ai, Vultr, and AWS.
- [Domain Registration & Renewal Comparison](${SITE_CONFIG.url}/domains-hosting): Transparent Year-1 vs. renewal pricing for .com, .ai, .dev, and .io domains.
- [SaaS & Developer Stack Directory](${SITE_CONFIG.url}/saas-tools): Free tiers, starting prices, pros/cons, and alternatives.
- [Interactive ROI & Cost Calculators](${SITE_CONFIG.url}/calculators): API vs. Self-Hosted GPU break-even, SaaS MRR/Churn, and Tech Freelancer rate calculators.
- [Blog & Engineering Cost Guides](${SITE_CONFIG.url}/blog): In-depth technical cost guides, LLM routing blueprints, domain renewal audits, and automated price digests.

## Live AI Model Snapshot (USD per 1M Tokens)
${topModels}

## Lowest Cloud GPU Hourly Rates
${topGpus}

## Popular Side-by-Side Model Comparisons
${topPairs}

## Recent Updates
${recentUpdates}
`;

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
