"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const CONSENT_KEY = "stackcost_ad_consent";

/**
 * Privacy & Cookie consent bar rendered only when Google AdSense is configured.
 * Defaults AdSense to non-personalized mode until the visitor explicitly accepts.
 */
export function ConsentBanner() {
  const adsenseId = SITE_CONFIG.adsenseId;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!adsenseId) return;
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (saved === "granted") {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.requestNonPersonalizedAds = 0;
        return;
      }
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.requestNonPersonalizedAds = 1;
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, [adsenseId]);

  if (!adsenseId || !visible) {
    return null;
  }

  function saveChoice(choice: "granted" | "essential") {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.requestNonPersonalizedAds = choice === "granted" ? 0 : 1;
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
  }

  return (
    <aside
      role="dialog"
      aria-label="Cookie and advertising privacy preferences"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-3xl rounded-2xl border border-[#cfc6b4] bg-[#fffdf8] p-4 shadow-lg sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs text-[#37352f]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#14532d]" />
          <p>
            StackCost uses privacy-preserving local calculations. Our ad partner may use
            cookies if you consent; otherwise only non-personalized ads are served. Read our{" "}
            <Link href="/privacy-policy" className="font-semibold text-[#14532d] underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => saveChoice("essential")}
            className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3 py-2 text-xs font-semibold text-[#37352f] hover:border-[#14532d]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => saveChoice("granted")}
            className="rounded-xl bg-[#14532d] px-3.5 py-2 text-xs font-semibold text-[#fffdf8] hover:bg-[#166534]"
          >
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
}
