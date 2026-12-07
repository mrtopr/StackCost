import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/store";
import { CloudGpuExplorer } from "@/components/CloudGpuExplorer";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cloud GPU Rental Price Tracker (H100, A100, L40S, RTX 4090)",
  description:
    "Compare live hourly and spot cloud GPU rental rates across RunPod, Lambda Cloud, Vast.ai, Vultr, and AWS EC2. Filter by VRAM and monthly cost.",
  alternates: { canonical: "/cloud-gpu" },
};

export default async function CloudGpuPage() {
  const catalog = await getCatalog();

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is the cheapest cloud H100 GPU hourly price?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Specialist GPU clouds and marketplaces offer NVIDIA H100 80GB instances starting around $1.89–$2.69/hr on-demand, compared to roughly $6.88/hr per GPU on hyperscaler on-demand tiers.",
        },
      },
      {
        "@type": "Question",
        name: "Should I rent a GPU 24/7 or use an LLM API?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Unless you sustain high 24/7 token throughput, hosted pay-per-token APIs are usually cheaper. Use the StackCost API vs. GPU ROI Calculator to find your exact daily request break-even point.",
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={faqSchema} />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
            Compute Cost Tracker · Updated {catalog.lastSyncedAt.slice(0, 10)}
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-bold text-[#181715]">
            Cloud GPU &amp; Compute Rental Tracker
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4a463f]">
            Compare hourly on-demand and spot GPU pricing across specialist AI clouds and
            hyperscalers. Sort by VRAM, rate, and estimated monthly spend.
          </p>
        </div>
        <Link
          href="/calculators"
          className="inline-flex shrink-0 items-center rounded-xl bg-[#14532d] px-4 py-2.5 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
        >
          API vs. GPU Break-Even Calculator
        </Link>
      </div>

      <AdSlot variant="leaderboard" />

      <CloudGpuExplorer offers={catalog.gpuOffers} />

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
          <h2 className="font-editorial text-lg font-bold text-[#181715]">
            VRAM Sizing Cheat Sheet
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#37352f]">
            <li>
              <strong className="text-[#14532d]">24 GB (RTX 3090 / 4090 / A10G):</strong> Whisper
              transcription, Flux/SDXL image generation, and 7B–14B quantized LLMs.
            </li>
            <li>
              <strong className="text-[#14532d]">48 GB (NVIDIA L40S):</strong> Comfortable single-card
              hosting for 32B models, video diffusion, and high-throughput embeddings.
            </li>
            <li>
              <strong className="text-[#14532d]">80–141 GB (A100 / H100 / H200):</strong> 70B
              models, LoRA fine-tuning, and multi-user vLLM production serving.
            </li>
          </ul>
        </div>
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
          <h2 className="font-editorial text-lg font-bold text-[#181715]">
            On-Demand vs. Spot vs. API
          </h2>
          <p className="mt-3 text-sm text-[#37352f]">
            Spot instances save 25%–55% for fault-tolerant training runs with checkpointing. For
            live SaaS apps with spiky traffic, check our{" "}
            <Link href="/calculators" className="font-semibold text-[#14532d] underline">
              API vs. GPU ROI Calculator
            </Link>{" "}
            before committing to 730 hours/month of dedicated compute.
          </p>
        </div>
      </section>
    </div>
  );
}
