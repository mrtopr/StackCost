import type { Metadata } from "next";
import { getCatalog } from "@/lib/store";
import { AutomationTrigger } from "@/components/AutomationTrigger";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Automation & Live Sync Status",
  description:
    "Inspect automated pricing sync runs, trigger live OpenRouter catalog updates, and view cron scheduling setup.",
  robots: { index: false, follow: false },
};

export default async function AutomationPage() {
  const catalog = await getCatalog();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
          Operations &amp; Scheduling
        </span>
        <h1 className="font-editorial mt-1 text-3xl font-bold text-[#181715]">
          Automated Posting &amp; Live Price Sync
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4a463f]">
          StackCost syncs AI model pricing from OpenRouter&apos;s live API, updates{" "}
          <code className="rounded bg-[#efe9dc] px-1.5 py-0.5 text-[#14532d]">data/catalog.json</code>
          , and automatically publishes structured changelog briefings to{" "}
          <code className="rounded bg-[#efe9dc] px-1.5 py-0.5 text-[#14532d]">/blog</code>{" "}
          whenever price changes or new flagship models appear.
        </p>
      </div>

      <div className="mt-8">
        <AutomationTrigger
          initialLastSynced={catalog.lastSyncedAt}
          initialLogs={catalog.syncLogs}
        />
      </div>

      <div className="mt-8 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
        <h2 className="font-editorial text-base font-bold text-[#181715]">
          How to Schedule Automatic Daily Runs
        </h2>
        <div className="mt-4 grid gap-4 text-xs md:grid-cols-2">
          <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <div className="font-semibold text-[#14532d]">1. Local CLI / Windows Task Scheduler</div>
            <pre className="mt-2 overflow-x-auto rounded bg-[#efe9dc] p-3 font-mono text-[#181715]">
              npm run sync
            </pre>
            <p className="mt-2 text-[#5c574d]">
              Executes <code className="text-[#181715]">scripts/sync.mjs</code> directly against the
              catalog and updates <code className="text-[#181715]">/blog</code> &amp;{" "}
              <code className="text-[#181715]">/feed.xml</code>.
            </p>
          </div>
          <div className="rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4">
            <div className="font-semibold text-[#b45309]">2. Hosted Cron (vercel.json / curl)</div>
            <pre className="mt-2 overflow-x-auto rounded bg-[#efe9dc] p-3 font-mono text-[#181715]">
              GET /api/cron/sync{"\n"}Authorization: Bearer $CRON_SECRET
            </pre>
            <p className="mt-2 text-[#5c574d]">
              Configured in <code className="text-[#181715]">vercel.json</code> to run daily at
              06:00 UTC automatically on deployment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
