import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description: `Transparency and FTC affiliate disclosure for ${SITE_CONFIG.name}.`,
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function AffiliateDisclosurePage() {
  return (
    <LegalPageLayout eyebrow="Transparency" title="Affiliate Disclosure">
      <p>
        In compliance with FTC guidelines, please assume that some outbound links to AI APIs,
        cloud GPU providers, domain registrars, and SaaS tools on {SITE_CONFIG.name} are
        affiliate or referral links.
      </p>
      <p>
        If you click a partner link and sign up or make a purchase, {SITE_CONFIG.name} may earn a
        commission at <strong>zero extra cost to you</strong>. This revenue funds our automated
        data syncing, hosting, and free calculators.
      </p>
      <p>
        Affiliate partnerships never alter our raw pricing data, renewal totals, or comparison
        table sorting.
      </p>
    </LegalPageLayout>
  );
}
