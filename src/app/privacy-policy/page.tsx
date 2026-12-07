import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy & Security",
  description: `Privacy policy, GDPR/CCPA rights, cookies, advertising consent, and security controls for ${SITE_CONFIG.name}.`,
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout eyebrow="Legal &amp; Security" title="Privacy Policy">
      <p>
        {SITE_CONFIG.name} respects your privacy and follows data-minimization principles. This
        policy explains what limited information is processed when you use our calculators,
        subscribe to price alerts, or view ads, as well as the security controls protecting the
        platform.
      </p>

      <h2 className="font-editorial pt-2 text-lg font-bold text-[#181715]">
        1. Calculator Inputs (Zero Server Storage)
      </h2>
      <p>
        All calculations on our interactive LLM API vs. GPU ROI, SaaS MRR, and freelance rate
        calculators execute locally in your browser. We do not transmit or store your workload
        volumes, revenue inputs, or tax assumptions on our servers.
      </p>

      <h2 className="font-editorial pt-2 text-lg font-bold text-[#181715]">
        2. Newsletter Subscriptions &amp; Deletion Rights
      </h2>
      <p>
        If you voluntarily subscribe to our weekly price-drop digest, we record only your
        normalized email address, UTC subscription timestamp, and signup page source. We do not
        store IP addresses inside subscriber records. You may unsubscribe or request complete
        erasure at any time by emailing{" "}
        <a href={`mailto:${SITE_CONFIG.email}`} className="font-semibold text-[#14532d] underline">
          {SITE_CONFIG.email}
        </a>{" "}
        or sending a <code className="rounded bg-[#efe9dc] px-1.5 py-0.5 text-xs">DELETE /api/newsletter</code>{" "}
        request with your email address.
      </p>

      <h2 className="font-editorial pt-2 text-lg font-bold text-[#181715]">
        3. Advertising, Cookies &amp; GDPR/CCPA Controls
      </h2>
      <p>
        When third-party advertising partners (such as Google AdSense) are enabled, StackCost
        defaults ad requests to non-personalized mode until you grant consent via our cookie
        preference banner. Under GDPR, UK GDPR, and CCPA/CPRA, you have the right to access,
        correct, or delete personal information and to decline personalized advertising cookies.
      </p>

      <h2 id="security" className="font-editorial scroll-mt-24 pt-2 text-lg font-bold text-[#181715]">
        4. Platform Security &amp; Vulnerability Disclosure
      </h2>
      <p>
        {SITE_CONFIG.name} enforces HTTPS/HSTS transport security, a strict per-request
        nonce-based Content Security Policy (CSP), cross-origin isolation headers (COOP/CORP),
        clickjacking prevention (<code className="rounded bg-[#efe9dc] px-1.5 py-0.5 text-xs">X-Frame-Options: DENY</code>),
        JSON-LD XSS escaping, and API rate limiting. Security researchers can inspect our RFC 9116
        disclosure file at{" "}
        <Link href="/.well-known/security.txt" className="font-semibold text-[#14532d] underline">
          /.well-known/security.txt
        </Link>{" "}
        or report issues directly to{" "}
        <a href={`mailto:${SITE_CONFIG.email}`} className="font-semibold text-[#14532d] underline">
          {SITE_CONFIG.email}
        </a>
        .
      </p>
    </LegalPageLayout>
  );
}
