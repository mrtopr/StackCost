import { NextResponse } from "next/server";
import { getCatalog, getUpdates } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [catalog, updates] = await Promise.all([getCatalog(), getUpdates()]);
    return NextResponse.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      lastSyncedAt: catalog.lastSyncedAt,
      counts: {
        aiModels: catalog.aiModels.length,
        gpuOffers: catalog.gpuOffers.length,
        domainPricing: catalog.domainPricing.length,
        saasTools: catalog.saasTools.length,
        updates: updates.length,
      },
    });
  } catch {
    return NextResponse.json(
      { status: "error", timestamp: new Date().toISOString() },
      { status: 503 }
    );
  }
}
