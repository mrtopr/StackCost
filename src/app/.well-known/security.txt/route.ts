import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function GET() {
  // RFC 9116 requires an Expires timestamp in ISO 8601 format (< 1 year in the future)
  const expires = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString();

  const body = [
    `# Security disclosure policy for ${SITE_CONFIG.name} (RFC 9116)`,
    `Contact: mailto:${SITE_CONFIG.email}`,
    `Contact: ${SITE_CONFIG.url}/contact`,
    `Expires: ${expires}`,
    `Preferred-Languages: en`,
    `Canonical: ${SITE_CONFIG.url}/.well-known/security.txt`,
    `Policy: ${SITE_CONFIG.url}/privacy-policy#security`,
    "",
  ].join("\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
