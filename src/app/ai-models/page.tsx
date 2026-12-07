import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog, getPopularComparisonPairs } from "@/lib/store";
import { SITE_CONFIG } from "@/lib/site-config";
import { AiModelsExplorer } from "@/components/AiModelsExplorer";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Model API Pricing & Benchmarks (USD per 1M Tokens)",
  description:
    "Live comparison of OpenAI, Anthropic Claude, Google Gemini, xAI Grok, DeepSeek, Meta Llama, Mistral, and Qwen API pricing per 1M tokens, context windows, and speed.",
  alternates: { canonical: "/ai-models" },
};

export default async function AiModelsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [catalog, pairs, params] = await Promise.all([
    getCatalog(),
    getPopularComparisonPairs(),
    searchParams,
  ]);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Which LLM API is cheapest per 1M tokens right now?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Open-weights hosted models and ultra-fast proprietary tiers like GPT-4o mini and Gemini 2.5 Flash ($0.15/$0.60 per 1M tokens) offer the lowest cost for high-volume workloads.",
        },
      },
      {
        "@type": "Question",
        name: "How often does StackCost refresh AI model pricing?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `StackCost runs an automated live catalog sync against upstream model feeds. Last sync: ${catalog.lastSyncedAt}.`,
        },
      },
    ],
  };

  const datasetSchema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${SITE_CONFIG.name} AI Model API Pricing Index`,
    description:
      "Structured token pricing, context lengths, and speed benchmarks for major proprietary and open-weights LLMs.",
    url: `${SITE_CONFIG.url}/ai-models`,
    dateModified: catalog.lastSyncedAt,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={[faqSchema, datasetSchema]} />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
            Live Token Index · Synced {catalog.lastSyncedAt.slice(0, 10)}
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-bold text-[#181715]">
            AI Model API Pricing &amp; Benchmarks
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4a463f]">
            Compare live input and output costs per 1M tokens, context window limits, and
            composite capability scores across proprietary and open-weights LLMs.
          </p>
        </div>
        <Link
          href="/calculators"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#14532d] px-4 py-2.5 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
        >
          Open API vs. GPU Calculator
        </Link>
      </div>

      <AdSlot variant="leaderboard" />

      <AiModelsExplorer models={catalog.aiModels} initialQuery={params.q || ""} />

      <section className="mt-12 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
        <h2 className="font-editorial text-lg font-bold text-[#181715]">
          Popular Head-to-Head Comparisons
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pairs.slice(0, 9).map((p) => (
            <Link
              key={p.slug}
              href={`/compare/${p.slug}`}
              className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] px-4 py-3 text-sm font-medium text-[#181715] transition hover:border-[#14532d] hover:text-[#14532d]"
            >
              {p.modelA.name} vs. {p.modelB.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
          <h2 className="font-editorial text-lg font-bold text-[#181715]">
            How to Choose the Right Pricing Tier
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-[#37352f]">
            <li>
              <strong className="text-[#14532d]">Under $0.50 / 1M tokens:</strong> Ideal for
              classification, extraction, summarization, and multi-agent routing steps.
            </li>
            <li>
              <strong className="text-[#14532d]">$1.00 – $5.00 / 1M output:</strong> Sweet spot for
              reasoning models, SQL generation, and customer-facing RAG synthesis.
            </li>
            <li>
              <strong className="text-[#92400e]">$10.00+ / 1M output:</strong> Reserve for
              complex multi-file code architecture, debugging, or high-stakes research tasks.
            </li>
          </ul>
        </div>
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
          <h2 className="font-editorial text-lg font-bold text-[#181715]">
            Frequently Asked Questions
          </h2>
          <div className="mt-3 space-y-3 text-sm">
            <div>
              <h3 className="font-semibold text-[#181715]">
                Which LLM API is cheapest per 1M tokens right now?
              </h3>
              <p className="mt-1 text-xs text-[#4f4b43]">
                Compact open-weights models (such as Qwen4 35B A3B) and fast proprietary tiers like
                GPT-4o mini and Gemini 2.5 Flash sit under $0.60/1M output tokens.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#181715]">
                How often does StackCost refresh model rates?
              </h3>
              <p className="mt-1 text-xs text-[#4f4b43]">
                Our automated sync checks upstream OpenRouter endpoints on schedule and updates
                comparison pages and calculators automatically.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
