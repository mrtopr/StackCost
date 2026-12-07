import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE_CONFIG.name} for pricing corrections, provider submissions, or sponsorships.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <LegalPageLayout eyebrow="Contact" title={`Contact ${SITE_CONFIG.name}`}>
      <p>
        Found an outdated GPU rate, a new AI model endpoint, or a registrar fee change? Want to
        discuss newsletter or category sponsorships? Reach out to our editorial desk directly:
      </p>
      <div className="rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-5 text-[#181715]">
        <div>
          <strong>Editorial &amp; Corrections:</strong>{" "}
          <a href={`mailto:${SITE_CONFIG.email}`} className="font-semibold text-[#14532d] underline">
            {SITE_CONFIG.email}
          </a>
        </div>
        <div className="mt-2">
          <strong>Machine-Readable Index:</strong>{" "}
          <a href="/llms.txt" className="font-semibold text-[#14532d] underline">
            {SITE_CONFIG.url}/llms.txt
          </a>
        </div>
      </div>
      <p>
        We review pricing correction submissions within 24–48 business hours.
      </p>
    </LegalPageLayout>
  );
}
