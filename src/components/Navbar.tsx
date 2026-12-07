"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Cpu, RefreshCw } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { TopNavSpinner } from "./TopNavSpinner";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e2d9c8] bg-[#f7f3eb]/95 backdrop-blur-md">
      <TopNavSpinner />
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14532d] text-[#fffdf8] shadow-sm">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <span className="font-editorial text-xl font-bold tracking-tight text-[#181715]">
              {SITE_CONFIG.name}
            </span>
            <span className="ml-2 hidden rounded-md border border-[#14532d]/25 bg-[#e6f2ea] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#14532d] sm:inline-block">
              Live Index
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {SITE_CONFIG.navLinks.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[#e6f2ea] text-[#14532d] font-semibold"
                    : "text-[#4a463f] hover:bg-[#efe9dc] hover:text-[#181715]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/automation"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6ccb9] bg-[#fffdf8] px-3 py-1.5 text-xs font-medium text-[#37352f] transition hover:border-[#14532d] hover:text-[#14532d]"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#15803d]" />
            Auto-Sync
          </Link>
          <Link
            href="/calculators"
            className="rounded-lg bg-[#14532d] px-3.5 py-1.5 text-xs font-semibold text-[#fffdf8] transition hover:bg-[#166534]"
          >
            ROI Calculator
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="rounded-lg border border-[#d6ccb9] bg-[#fffdf8] p-2 text-[#37352f] md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-[#e2d9c8] bg-[#fffdf8] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {SITE_CONFIG.navLinks.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-[#e6f2ea] font-semibold text-[#14532d]"
                      : "text-[#37352f] hover:bg-[#efe9dc]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/automation"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#14532d] hover:bg-[#e6f2ea]"
            >
              Automation &amp; Sync Status
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
