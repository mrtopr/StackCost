"use client";

import { useEffect } from "react";
import { SITE_CONFIG } from "@/lib/site-config";

interface AdSlotProps {
  slotId?: string;
  variant?: "leaderboard" | "in-content" | "sidebar";
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<AdSlotProps["variant"]>, string> = {
  leaderboard: "min-h-[90px] w-full",
  "in-content": "min-h-[120px] w-full",
  sidebar: "min-h-[250px] w-full",
};

/**
 * CLS-safe Google AdSense container.
 * Renders cleanly only when NEXT_PUBLIC_ADSENSE_ID is configured so no dummy
 * placeholder boxes ever appear to visitors.
 */
export function AdSlot({
  slotId = "0000000000",
  variant = "leaderboard",
  className = "",
}: AdSlotProps) {
  const adsenseId = SITE_CONFIG.adsenseId;

  useEffect(() => {
    if (!adsenseId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push errors
    }
  }, [adsenseId, slotId]);

  if (!adsenseId) {
    return null;
  }

  return (
    <div
      className={`my-6 flex items-center justify-center overflow-hidden rounded-xl border border-[#e2d9c8] bg-[#fffdf8] ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <ins
        className="adsbygoogle block w-full"
        data-ad-client={adsenseId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
