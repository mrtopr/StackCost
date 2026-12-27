const GA_HOSTS =
  "https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com";
const ADSENSE_SCRIPT_HOSTS =
  "https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://adservice.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.googletagservices.com";
const ADSENSE_FRAME_HOSTS =
  "https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.google.com";

export function buildCspHeader(
  nonce: string,
  options: { isDev?: boolean; hasAdsense?: boolean } = {},
): string {
  const isDev = options.isDev ?? process.env.NODE_ENV === "development";
  const hasAdsense =
    options.hasAdsense ?? Boolean((process.env.NEXT_PUBLIC_ADSENSE_ID || "").trim());

  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    GA_HOSTS,
    ...(isDev ? ["'unsafe-eval'"] : []),
    ...(hasAdsense ? [ADSENSE_SCRIPT_HOSTS] : []),
  ].join(" ");

  const connectSrc = [
    "'self'",
    GA_HOSTS,
    ...(hasAdsense ? [ADSENSE_SCRIPT_HOSTS] : []),
  ].join(" ");

  const imgSrc = [
    "'self'",
    "blob:",
    "data:",
    GA_HOSTS,
    ...(hasAdsense
      ? [
          "https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google",
        ]
      : []),
  ].join(" ");

  const frameSrc = [
    "'self'",
    ...(hasAdsense ? [ADSENSE_FRAME_HOSTS] : []),
  ].join(" ");

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSrc}`,
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    `frame-src ${frameSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}
