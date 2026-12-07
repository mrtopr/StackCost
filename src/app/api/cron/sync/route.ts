import { NextRequest, NextResponse } from "next/server";
import { runAutomatedSync } from "@/lib/sync-engine";
import { getCatalog } from "@/lib/store";
import { isCronAuthorized } from "@/lib/security";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authGuard(req: NextRequest): NextResponse | null {
  const { authorized, misconfigured } = isCronAuthorized(
    req.headers.get("authorization")
  );
  if (misconfigured) {
    return NextResponse.json(
      {
        error:
          "CRON_SECRET is not configured in production. Set CRON_SECRET to authorize sync requests.",
      },
      { status: 503 }
    );
  }
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

/**
 * Vercel Cron invokes GET /api/cron/sync with `Authorization: Bearer $CRON_SECRET`.
 * Pass `?mode=status` to inspect recent logs without triggering a live sync.
 */
export async function GET(req: NextRequest) {
  const blocked = authGuard(req);
  if (blocked) return blocked;

  if (req.nextUrl.searchParams.get("mode") === "status") {
    const catalog = await getCatalog();
    return NextResponse.json({
      lastSyncedAt: catalog.lastSyncedAt,
      recentLogs: catalog.syncLogs.slice(0, 5),
    });
  }

  const log = await runAutomatedSync();
  return NextResponse.json({ ok: log.status === "success", log });
}

export async function POST(req: NextRequest) {
  const blocked = authGuard(req);
  if (blocked) return blocked;

  const log = await runAutomatedSync();
  return NextResponse.json({ ok: log.status === "success", log });
}
