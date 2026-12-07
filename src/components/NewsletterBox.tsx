"use client";

import { useState, FormEvent } from "react";
import { Mail, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";

interface NewsletterBoxProps {
  source?: string;
  compact?: boolean;
}

export function NewsletterBox({
  source = "site-banner",
  compact = false,
}: NewsletterBoxProps) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, website }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Could not subscribe. Try again.");
        return;
      }
      setStatus("done");
      setMessage(data.message || "Subscribed!");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <section
      className={`rounded-2xl border border-[#cfe0d5] bg-[#eef6f0] ${
        compact ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#14532d]/20 bg-[#fffdf8] px-3 py-1 text-xs font-semibold text-[#14532d]">
            <Mail className="h-3.5 w-3.5" />
            Weekly Price-Drop &amp; Model Digest
          </div>
          <h3 className="font-editorial mt-3 text-xl font-bold tracking-tight text-[#181715]">
            Get automated AI, GPU &amp; SaaS price drops in your inbox
          </h3>
          <p className="mt-1.5 text-sm text-[#4a463f]">
            One concise weekly briefing tracking LLM token cuts, H100/RTX rental deals, and domain renewal promos. Zero fluff.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full max-w-md">
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={`website-${source}`}>Leave blank</label>
            <input
              id={`website-${source}`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              aria-label="Email address"
              className="w-full rounded-xl border border-[#cfc6b4] bg-[#fffdf8] px-4 py-2.5 text-sm text-[#181715] placeholder-[#8b8478] focus:border-[#14532d] focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#14532d] px-5 py-2.5 text-sm font-semibold text-[#fffdf8] transition hover:bg-[#166534] disabled:opacity-60"
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  Subscribe
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
          {message && (
            <p
              className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
                status === "error" ? "text-[#b91c1c]" : "text-[#14532d]"
              }`}
            >
              {status === "done" && <CheckCircle2 className="h-3.5 w-3.5" />}
              {message}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
