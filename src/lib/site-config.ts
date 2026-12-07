function normalizeSiteUrl(rawUrl?: string): string {
  const candidate = (rawUrl || "").trim().replace(/\/+$/, "");
  if (!candidate) return "http://localhost:3000";
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "http://localhost:3000";
    }
    return parsed.origin;
  } catch {
    return "http://localhost:3000";
  }
}

export const SITE_CONFIG = {
  name: "StackCost",
  tagline: "Live AI, Cloud GPU, Domain & SaaS Cost Intelligence",
  description:
    "Compare live AI model API pricing, cloud GPU rental rates, true domain renewal costs, and SaaS pricing tiers. Includes interactive ROI calculators and automated price-drop tracking.",
  domain: "stackcost.io",
  url: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  email: "editorial@stackcost.io",
  twitterHandle: "@stackcost",
  adsenseId: (process.env.NEXT_PUBLIC_ADSENSE_ID || "").trim(),
  defaultOgImage: "/opengraph-image",
  navLinks: [
    { label: "AI Models", href: "/ai-models" },
    { label: "Cloud & GPU", href: "/cloud-gpu" },
    { label: "Domains", href: "/domains-hosting" },
    { label: "SaaS Tools", href: "/saas-tools" },
    { label: "Calculators", href: "/calculators" },
    { label: "Blog & Guides", href: "/blog" },
  ],
  footerComplianceLinks: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Affiliate Disclosure", href: "/affiliate-disclosure" },
    { label: "Automation & Sync", href: "/automation" },
  ],
} as const;

export function sanitizeHttpUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") {
      return null;
    }
    return u.toString();
  } catch {
    return null;
  }
}

export function buildAffiliateUrl(baseUrl: string, campaign = "stackcost"): string {
  try {
    const u = new URL(baseUrl.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") {
      return "#";
    }
    if (!u.searchParams.has("utm_source")) {
      u.searchParams.set("utm_source", "stackcost");
    }
    if (!u.searchParams.has("utm_medium")) {
      u.searchParams.set("utm_medium", "referral");
    }
    if (!u.searchParams.has("utm_campaign")) {
      u.searchParams.set("utm_campaign", campaign);
    }
    return u.toString();
  } catch {
    return "#";
  }
}
