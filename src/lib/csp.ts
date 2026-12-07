const ADSENSE_SCRIPT_HOSTS =
  "https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://adservice.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google";
const ADSENSE_FRAME_HOSTS =
  "https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://www.google.com";

export function buildCspHeader(
  nonce: string,
  options: { isDev?: boolean; hasAdsense?: boolean } = {}
): string {
  const isDev = options.isDev ?? process.env.NODE_ENV === "development";
  const hasAdsense =
    options.hasAdsense ?? Boolean((process.env.NEXT_PUBLIC_ADSENSE_ID || "").trim());

  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    ...(hasAdsense ? [ADSENSE_SCRIPT_HOSTS] : []),
  ].join(" ");

  const connectSrc = [
    "'self'",
    ...(hasAdsense ? [ADSENSE_SCRIPT_HOSTS] : []),
  ].join(" ");

  const imgSrc = [
    "'self'",
    "blob:",
    "data:",
    ...(hasAdsense
      ? [
          "https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google",
        ]
      : []),
  ].join(" ");

  const frameSrc = hasAdsense ? ADSENSE_FRAME_HOSTS : "'none'";

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSrc}`,
    "font-src 'self'",
    `connect-src ${connectSrc}`,
    `frame-src ${frameSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(!isDev ? ["upgrade-insecure-requests"] : []),
  ];

  return directives.join("; ");
}
