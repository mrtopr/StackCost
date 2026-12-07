import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export function GET() {
  const rawId = SITE_CONFIG.adsenseId.trim();
  if (!rawId) {
    return new NextResponse(
      "# ads.txt inactive — set NEXT_PUBLIC_ADSENSE_ID in environment variables\n",
      {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const pubId = rawId.startsWith("ca-") ? rawId.slice(3) : rawId;
  const line = `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`;

  return new NextResponse(line, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
