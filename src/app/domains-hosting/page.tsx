import type { Metadata } from "next";
import { getCatalog } from "@/lib/store";
import { DomainExplorer } from "@/components/DomainExplorer";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Domain Registration & True Renewal Price Comparison (.com, .ai, .dev, .io)",
  description:
    "Compare Year-1 promo prices against real Year-2+ renewal rates across Cloudflare Registrar, Porkbun, Spaceship, Namecheap, and GoDaddy.",
  alternates: { canonical: "/domains-hosting" },
};

export default async function DomainsHostingPage() {
  const catalog = await getCatalog();

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Which domain registrar has the lowest .com renewal price?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Spaceship ($9.98/yr), Cloudflare Registrar ($10.44/yr at-cost), and Porkbun ($11.06/yr) consistently offer the lowest multi-year .com renewal pricing with free WHOIS privacy.",
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={faqSchema} />

      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#b45309]">
          Zero-Trap Registrar Index
        </span>
        <h1 className="font-editorial mt-1 text-3xl font-bold text-[#181715]">
          Domain Registration &amp; True Renewal Comparison
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4a463f]">
          Don&apos;t get burned by cheap Year-1 promos that double in Year 2. Compare 1-year,
          3-year, 5-year, and 10-year total ownership costs across top registrars.
        </p>
      </div>

      <AdSlot variant="leaderboard" />

      <DomainExplorer rows={catalog.domainPricing} />

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
          <h2 className="font-editorial text-lg font-bold text-[#181715]">
            3 Rules to Avoid Domain Renewal Traps
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#37352f]">
            <li>
              <strong className="text-[#14532d]">1. Compare 5-year TCO, not Year-1 promos:</strong>{" "}
              A $1 promo domain that renews at $23/yr costs $93 over 5 years—almost double a flat
              $10.44/yr registrar.
            </li>
            <li>
              <strong className="text-[#14532d]">2. Never pay extra for WHOIS privacy:</strong>{" "}
              Modern registrars include GDPR/WHOIS redaction free by default.
            </li>
            <li>
              <strong className="text-[#14532d]">3. Budget 2-year minimums for .ai:</strong>{" "}
              The .ai registry requires 2-year increments on initial registration and renewals.
            </li>
          </ul>
        </div>
        <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
          <h2 className="font-editorial text-lg font-bold text-[#181715]">
            Which TLD Should You Pick?
          </h2>
          <p className="mt-3 text-sm text-[#37352f]">
            <strong>.com</strong> remains the highest-trust default for content, affiliate, and
            broad SaaS sites (~$10–$11/yr renewal). <strong>.dev</strong> is great for developer
            tools (~$12/yr), while <strong>.ai</strong> and <strong>.io</strong> carry $40–$90/yr
            ongoing overhead per domain.
          </p>
        </div>
      </section>
    </div>
  );
}
