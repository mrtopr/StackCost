import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of service and pricing disclaimer for ${SITE_CONFIG.name}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPageLayout eyebrow="Legal" title="Terms of Service">
      <p>
        By accessing {SITE_CONFIG.name}, you agree that all pricing benchmarks, token cost
        estimates, cloud GPU rates, and ROI calculator outputs are provided for informational and
        planning purposes only.
      </p>
      <h2 className="font-editorial pt-2 text-lg font-bold text-[#181715]">Pricing Accuracy</h2>
      <p>
        Cloud providers, AI labs, and domain registrars change pricing frequently and may apply
        regional taxes, egress fees, or volume commitments. Always verify final checkout or API
        billing rates on the vendor&apos;s official website before committing production spend.
      </p>
      <h2 className="font-editorial pt-2 text-lg font-bold text-[#181715]">No Financial or Legal Advice</h2>
      <p>
        Our SaaS valuation and consulting rate calculators provide mathematical estimates and do
        not constitute financial, tax, or legal advice.
      </p>
    </LegalPageLayout>
  );
}
