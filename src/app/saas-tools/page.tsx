import type { Metadata } from "next";
import { getCatalog } from "@/lib/store";
import { SaasToolsExplorer } from "@/components/SaasToolsExplorer";
import { AdSlot } from "@/components/AdSlot";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SaaS & Developer Stack Pricing, Free Tiers & Alternatives",
  description:
    "Honest breakdown of free-tier limits, starting paid plans, pros/cons, and alternatives across 25 developer SaaS tools including Vercel, Railway, Fly.io, Render, Hetzner, Coolify, Supabase, Neon, Turso, Convex, Upstash, Clerk, Better Auth, Cursor, Windsurf, GitHub Copilot, Claude Code, Resend, Postmark, Loops, Beehiiv, PostHog, Plausible, Umami, and Cloudflare.",
  alternates: { canonical: "/saas-tools" },
};

export default async function SaasToolsPage() {
  const catalog = await getCatalog();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
          Developer &amp; Builder Stack
        </span>
        <h1 className="font-editorial mt-1 text-3xl font-bold text-[#181715]">
          SaaS Tools, Free Tiers &amp; Pricing Breakdowns
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4a463f]">
          Compare starting monthly costs, real free-tier limits, trade-offs, and verified
          alternatives across {catalog.saasTools.length} core builder tools before locking your
          stack into a subscription.
        </p>
      </div>

      <AdSlot variant="leaderboard" />

      <SaasToolsExplorer tools={catalog.saasTools} />

      <section className="mt-12 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
        <h2 className="font-editorial text-lg font-bold text-[#181715]">
          How to Keep SaaS Overhead Under $30/Month at Launch
        </h2>
        <div className="mt-3 grid gap-4 text-sm text-[#37352f] md:grid-cols-3">
          <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <h3 className="font-bold text-[#14532d]">1. Avoid Per-Seat Traps Early</h3>
            <p className="mt-1 text-xs text-[#4f4b43]">
              Start on generous usage-based or free builder tiers (Cloudflare CDN, Neon/Supabase,
              Clerk 10K MAU, Umami 100K events) rather than multi-seat enterprise plans.
            </p>
          </div>
          <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <h3 className="font-bold text-[#14532d]">2. Watch Bandwidth &amp; Egress Fees</h3>
            <p className="mt-1 text-xs text-[#4f4b43]">
              Media-heavy sites and viral launches can trigger surprise PaaS bandwidth bills. Put
              Cloudflare caching or R2 zero-egress storage in front of static assets.
            </p>
          </div>
          <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <h3 className="font-bold text-[#14532d]">3. Audit Renewals Quarterly</h3>
            <p className="mt-1 text-xs text-[#4f4b43]">
              Pair flat-rate AI coding tools ($15–$20/mo) with metered APIs only where automation
              generates measurable revenue.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
