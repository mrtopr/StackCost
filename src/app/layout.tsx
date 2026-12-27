const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-BV6J2YEV5E";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import "./globals.css";
import { SITE_CONFIG } from "@/lib/site-config";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { ConsentBanner } from "@/components/ConsentBanner";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url), verification: { google: "JH2LY4iatANhYhXr7DziNCLwbZ9meMmdD68G_ukrvFQ" , other: { "google-site-verification": "ooO1mCApKu4F9H6XqTzv1oGGV_ffKrsGvhd2Cv6o8bg" }},
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    "AI model API pricing",
    "LLM token cost calculator",
    "cheapest cloud GPU H100",
    "domain renewal price comparison",
    "SaaS pricing comparison",
    "API vs self hosted GPU ROI",
  ],
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": `${SITE_CONFIG.url}/feed.xml`,
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    images: [
      {
        url: SITE_CONFIG.defaultOgImage,
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    images: [SITE_CONFIG.defaultOgImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const nonce = headersList.get("x-nonce") || undefined;

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      email: SITE_CONFIG.email,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_CONFIG.url}/ai-models?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#f7f3eb] text-[#181715]">
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} nonce={nonce} strategy="afterInteractive" />
        <Script id="google-analytics" nonce={nonce} strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA_ID}');`}
        </Script>
        {SITE_CONFIG.adsenseId ? (
          <Script
            id="adsense-loader"
            nonce={nonce}
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.adsenseId}`}
            crossOrigin="anonymous"
          />
        ) : null}
        <JsonLd data={orgSchema} />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ConsentBanner />
      </body>
    </html>
  );
}
