import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `How ${SITE_CONFIG.name} tracks AI model API pricing, cloud GPU rental rates, domain renewals, and SaaS stacks.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <LegalPageLayout eyebrow="About Us" title={`About ${SITE_CONFIG.name}`}>
      <p>
        <strong>{SITE_CONFIG.name}</strong> is an independent cost-intelligence index built for
        developers, AI engineers, and SaaS founders. Our goal is to replace outdated blog posts
        and hidden pricing traps with live, structured, comparable data.
      </p>
      <h2 className="font-editorial pt-2 text-lg font-bold text-[#181715]">How Our Data Works</h2>
      <p>
        Our automated sync pipeline queries public upstream APIs and provider pricing endpoints to
        normalize AI token rates per 1M tokens, GPU hourly/spot rates, and domain multi-year
        renewal totals. When upstream model prices change, we log the diff and publish transparent
        changelogs.
      </p>
      <h2 className="font-editorial pt-2 text-lg font-bold text-[#181715]">Editorial Independence</h2>
      <p>
        While {SITE_CONFIG.name} participates in software and infrastructure affiliate programs and
        displays programmatic ads, inclusion in our pricing tables cannot be bought. Lowest-cost
        and benchmark rankings are sorted strictly by verifiable pricing and specs.
      </p>
    </LegalPageLayout>
  );
}
