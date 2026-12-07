import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#dfd6c5] bg-[#efe9dc]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="font-editorial text-xl font-bold text-[#181715]">
              {SITE_CONFIG.name}
            </Link>
            <p className="mt-2 max-w-md text-sm text-[#4f4b43]">
              {SITE_CONFIG.description}
            </p>
            <p className="mt-3 text-xs text-[#6b665c]">
              Machine-readable endpoints:{" "}
              <Link href="/llms.txt" className="font-medium text-[#14532d] hover:underline">
                /llms.txt
              </Link>{" "}
              ·{" "}
              <Link href="/sitemap.xml" className="font-medium text-[#14532d] hover:underline">
                /sitemap.xml
              </Link>{" "}
              ·{" "}
              <Link href="/feed.xml" className="font-medium text-[#14532d] hover:underline">
                /feed.xml
              </Link>{" "}
              ·{" "}
              <Link
                href="/.well-known/security.txt"
                className="font-medium text-[#14532d] hover:underline"
              >
                security.txt
              </Link>
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#181715]">
              Cost Trackers
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-[#4f4b43]">
              {SITE_CONFIG.navLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#14532d]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#181715]">
              Editorial &amp; Legal
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-[#4f4b43]">
              {SITE_CONFIG.footerComplianceLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#14532d]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-1 border-t border-[#dcd2bf] pt-6 text-center">
          <span className="font-signature text-2xl font-semibold text-[#14532d]">
            Sachin Bhardwaj
          </span>
          <span className="text-[11px] italic tracking-wide text-[#6b665c]">
            built with care · mrtopr
          </span>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[#dcd2bf] pt-6 text-xs text-[#6b665c] sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.name}. Pricing data is
            verified automatically &amp; curated for informational use.
          </p>
          <p>
            Some outbound links are affiliate referrals. See our{" "}
            <Link href="/affiliate-disclosure" className="text-[#37352f] underline">
              Affiliate Disclosure
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
