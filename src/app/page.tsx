import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Server,
  Globe,
  Layers,
  Calculator,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
import {
  formatTokenPrice,
  getCatalog,
  getPopularComparisonPairs,
  getUpdates,
} from "@/lib/store";
import { SITE_CONFIG } from "@/lib/site-config";
import { AdSlot } from "@/components/AdSlot";
import { NewsletterBox } from "@/components/NewsletterBox";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, updates, pairs] = await Promise.all([
    getCatalog(),
    getUpdates(),
    getPopularComparisonPairs(),
  ]);

  const topModels = [...catalog.aiModels]
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .slice(0, 6);
  const topGpus = [...catalog.gpuOffers]
    .sort((a, b) => a.hourlyUsd - b.hourlyUsd)
    .slice(0, 5);
  const comDomains = [...catalog.domainPricing]
    .filter((d) => d.tld === ".com")
    .sort((a, b) => a.renewalUsd - b.renewalUsd)
    .slice(0, 5);

  const cheapestH100 = [...catalog.gpuOffers]
    .filter((g) => g.gpuName.includes("H100"))
    .sort((a, b) => a.hourlyUsd - b.hourlyUsd)[0];
  const cheapestCom = comDomains[0];
  const cheapestModelInput = [...catalog.aiModels].sort(
    (a, b) => a.inputPer1M - b.inputPer1M
  )[0];

  const featuredGuides = updates.filter((u) => !u.automated).slice(0, 6);
  const latestDigests = updates.filter((u) => u.automated).slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#dfd6c5] bg-[#fffdf8] p-7 shadow-sm sm:p-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#14532d]/20 bg-[#e6f2ea] px-3 py-1 text-xs font-semibold text-[#14532d]">
            <RefreshCw className="h-3.5 w-3.5" />
            Auto-Synced Pricing Index · Updated {catalog.lastSyncedAt.slice(0, 10)}
          </div>
          <h1 className="font-editorial mt-4 text-3xl font-bold tracking-tight text-[#181715] sm:text-5xl">
            Live AI, Cloud GPU, Domain &amp; SaaS{" "}
            <span className="text-[#14532d]">Cost Intelligence</span>
          </h1>
          <p className="mt-4 text-base text-[#4a463f] sm:text-lg">
            {SITE_CONFIG.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/ai-models"
              className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-5 py-3 text-sm font-semibold text-[#fffdf8] transition hover:bg-[#166534]"
            >
              Compare AI Model Prices
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/calculators"
              className="inline-flex items-center gap-2 rounded-xl border border-[#cfc6b4] bg-[#faf6ee] px-5 py-3 text-sm font-semibold text-[#181715] transition hover:border-[#14532d] hover:text-[#14532d]"
            >
              <Calculator className="h-4 w-4 text-[#14532d]" />
              API vs. GPU ROI Calculator
            </Link>
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-xl border border-[#cfc6b4] bg-[#fffdf8] px-5 py-3 text-sm font-semibold text-[#37352f] transition hover:border-[#14532d] hover:text-[#14532d]"
            >
              <BookOpen className="h-4 w-4 text-[#b45309]" />
              Read Cost Guides
            </Link>
          </div>
        </div>

        {/* Live KPI Strip */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/ai-models"
            className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4 transition hover:border-[#14532d]"
          >
            <div className="text-xs font-medium text-[#6b665c]">Tracked AI Models</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#181715]">
              {catalog.aiModels.length}
            </div>
            <div className="mt-1 text-xs font-semibold text-[#14532d]">
              From {cheapestModelInput ? formatTokenPrice(cheapestModelInput.inputPer1M) : "$0.06"} / 1M tokens →
            </div>
          </Link>

          <Link
            href="/cloud-gpu"
            className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4 transition hover:border-[#14532d]"
          >
            <div className="text-xs font-medium text-[#6b665c]">Lowest H100 (80GB)</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#14532d]">
              {cheapestH100 ? `$${cheapestH100.hourlyUsd.toFixed(2)}/hr` : "$1.89/hr"}
            </div>
            <div className="mt-1 text-xs text-[#6b665c]">
              {cheapestH100 ? cheapestH100.provider : "Vast.ai"} · On-demand
            </div>
          </Link>

          <Link
            href="/domains-hosting"
            className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4 transition hover:border-[#14532d]"
          >
            <div className="text-xs font-medium text-[#6b665c]">Lowest .com Renewal</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#b45309]">
              {cheapestCom ? `$${cheapestCom.renewalUsd.toFixed(2)}/yr` : "$9.98/yr"}
            </div>
            <div className="mt-1 text-xs text-[#6b665c]">
              {cheapestCom ? cheapestCom.registrar : "Spaceship"} · Free WHOIS
            </div>
          </Link>

          <Link
            href="/saas-tools"
            className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4 transition hover:border-[#14532d]"
          >
            <div className="text-xs font-medium text-[#6b665c]">SaaS Stack Reviews</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#181715]">
              {catalog.saasTools.length}
            </div>
            <div className="mt-1 text-xs font-semibold text-[#14532d]">
              Free tiers &amp; alternatives →
            </div>
          </Link>
        </div>
      </section>

      <AdSlot variant="leaderboard" />

      {/* Category Hubs */}
      <section className="mt-10">
        <h2 className="font-editorial text-2xl font-bold text-[#181715]">
          Explore Cost Trackers
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Cpu,
              title: "AI Models & Token Pricing",
              desc: "Compare OpenAI, Anthropic, Google, DeepSeek, Qwen & Llama costs per 1M tokens.",
              href: "/ai-models",
              color: "text-[#14532d]",
            },
            {
              icon: Server,
              title: "Cloud GPU & Compute",
              desc: "Hourly & spot rates for H200, H100, A100, L40S, RTX 4090 & 3090 instances.",
              href: "/cloud-gpu",
              color: "text-[#15803d]",
            },
            {
              icon: Globe,
              title: "Domains & Renewals",
              desc: "Expose Year-2 renewal traps across .com, .ai, .dev, .io, and .co registrars.",
              href: "/domains-hosting",
              color: "text-[#b45309]",
            },
            {
              icon: Layers,
              title: "SaaS & Dev Stack",
              desc: "Honest free-tier limits, paid tiers, pros/cons, and alternatives.",
              href: "/saas-tools",
              color: "text-[#0f766e]",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-5 shadow-sm transition hover:border-[#14532d]"
            >
              <card.icon className={`h-6 w-6 ${card.color}`} />
              <h3 className="mt-3 font-bold text-[#181715] group-hover:text-[#14532d]">
                {card.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#4f4b43]">{card.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Top Models Snapshot + Popular Comparisons */}
      <section className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-bold text-[#181715]">
              Top Frontier AI Models
            </h2>
            <Link href="/ai-models" className="text-xs font-semibold text-[#14532d] hover:underline">
              View all {catalog.aiModels.length} →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#ece4d5]">
            {topModels.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <Link
                    href={`/ai-models/${m.slug}`}
                    className="font-semibold text-[#181715] hover:text-[#14532d]"
                  >
                    {m.name}
                  </Link>
                  <div className="text-xs text-[#6b665c]">
                    {m.provider} · {Math.round(m.contextWindow / 1000)}K ctx · {m.speedTokensPerSec} tok/s
                  </div>
                </div>
                <div className="text-right font-mono text-xs">
                  <div className="font-semibold text-[#14532d]">{formatTokenPrice(m.inputPer1M)} in</div>
                  <div className="font-semibold text-[#92400e]">{formatTokenPrice(m.outputPer1M)} out</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#14532d]" />
            <h2 className="font-editorial text-lg font-bold text-[#181715]">
              Side-by-Side Comparisons
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#6b665c]">
            Programmatic head-to-head cost &amp; benchmark breakdowns:
          </p>
          <div className="mt-4 space-y-2.5">
            {pairs.slice(0, 6).map((p) => (
              <Link
                key={p.slug}
                href={`/compare/${p.slug}`}
                className="flex items-center justify-between rounded-xl border border-[#e2d9c8] bg-[#faf6ee] px-4 py-2.5 text-sm font-medium text-[#181715] transition hover:border-[#14532d] hover:text-[#14532d]"
              >
                <span>
                  {p.modelA.name} <span className="text-[#7a7367]">vs</span> {p.modelB.name}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#14532d]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Live Cloud GPU & Domain Renewal Quick-Compare */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-bold text-[#181715]">
              Lowest Hourly Cloud GPUs
            </h2>
            <Link href="/cloud-gpu" className="text-xs font-semibold text-[#14532d] hover:underline">
              All {catalog.gpuOffers.length} GPUs →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#ece4d5]">
            {topGpus.map((g) => (
              <div key={g.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <div className="font-semibold text-[#181715]">{g.gpuName}</div>
                  <div className="text-xs text-[#6b665c]">
                    {g.provider} · {g.vramGb}GB VRAM · {g.region}
                  </div>
                </div>
                <div className="font-mono text-xs font-bold text-[#14532d]">
                  ${g.hourlyUsd.toFixed(2)}/hr
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-bold text-[#181715]">
              True .com Renewal Comparison
            </h2>
            <Link
              href="/domains-hosting"
              className="text-xs font-semibold text-[#14532d] hover:underline"
            >
              Compare .ai / .dev / .io →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#ece4d5]">
            {comDomains.map((d) => (
              <div key={d.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <div className="font-semibold text-[#181715]">{d.registrar}</div>
                  <div className="text-xs text-[#6b665c]">
                    Year 1: ${d.firstYearUsd.toFixed(2)} · Free WHOIS Privacy
                  </div>
                </div>
                <div className="text-right font-mono text-xs">
                  <div className="font-bold text-[#b45309]">${d.renewalUsd.toFixed(2)}/yr</div>
                  <div className="text-[11px] text-[#6b665c]">
                    5Y: ${(d.firstYearUsd + 4 * d.renewalUsd).toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Long-Form Guides */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#181715]">
              In-Depth Engineering Cost Guides
            </h2>
            <p className="mt-1 text-sm text-[#5c574d]">
              Long-form benchmarks, break-even formulas, and architecture playbooks.
            </p>
          </div>
          <Link href="/blog" className="text-xs font-semibold text-[#14532d] hover:underline">
            All {updates.length} articles →
          </Link>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {featuredGuides.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="flex flex-col justify-between rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm transition hover:border-[#14532d]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-[#e6f2ea] px-2.5 py-0.5 font-semibold text-[#14532d]">
                    {post.category}
                  </span>
                  <span className="text-[#6b665c]">
                    {post.publishedAt.slice(0, 10)} · {post.readingTimeMin} min read
                  </span>
                </div>
                <h3 className="font-editorial mt-3 text-lg font-bold text-[#181715]">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm text-[#4f4b43]">{post.excerpt}</p>
              </div>
              <span className="mt-4 text-xs font-semibold text-[#14532d]">
                Read full guide →
              </span>
            </Link>
          ))}
        </div>

        {latestDigests.length > 0 && (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {latestDigests.map((digest) => (
              <Link
                key={digest.id}
                href={`/blog/${digest.slug}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-4 transition hover:border-[#14532d]"
              >
                <div>
                  <span className="rounded bg-[#fef3c7] px-2 py-0.5 text-[10px] font-bold uppercase text-[#92400e]">
                    Auto-Synced Digest · {digest.publishedAt.slice(0, 10)}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-[#181715]">{digest.title}</h3>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#14532d]" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Editorial Verification Trust Strip */}
      <section className="mt-12 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#14532d]" />
          <div>
            <h2 className="font-editorial text-lg font-bold text-[#181715]">
              How StackCost Verifies Pricing &amp; Keeps Data Fresh
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4a463f]">
              AI token rates are synchronized directly against upstream OpenRouter model endpoints
              via our automated ingestion pipeline, while cloud GPU hourly rates, domain 2-year/5-year
              renewal fees, and SaaS free-tier caps are audited against official provider pricing
              schedules. Every calculator on StackCost reads directly from this live dataset.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-12">
        <NewsletterBox source="home-page" />
      </div>
    </div>
  );
}
