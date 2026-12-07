"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

/**
 * Lightweight navigation indicator shown immediately when clicking internal links
 * and cleared automatically when Next.js completes the route transition.
 */
export function TopNavSpinner() {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    setNavigating(false);
  }, [pathname]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (
        !href ||
        !href.startsWith("/") ||
        href.startsWith("//") ||
        anchor.hasAttribute("download") ||
        anchor.target === "_blank"
      ) {
        return;
      }
      const cleanHref = href.split("?")[0].split("#")[0];
      if (cleanHref !== pathname) {
        setNavigating(true);
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [pathname]);

  useEffect(() => {
    if (!navigating) return;
    const timer = setTimeout(() => setNavigating(false), 8000);
    return () => clearTimeout(timer);
  }, [navigating]);

  if (!navigating) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-[#e6f2ea]"
      >
        <div className="h-full w-1/2 animate-pulse bg-[#14532d]" />
      </div>
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-[#cfe0d5] bg-[#fffdf8] px-3.5 py-2 text-xs font-semibold text-[#14532d] shadow-md"
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span>Loading page...</span>
      </div>
    </>
  );
}
