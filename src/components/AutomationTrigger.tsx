"use client";

import { useState } from "react";
import { RefreshCw, CheckCircle2, AlertTriangle, KeyRound } from "lucide-react";
import type { SyncRunLog } from "@/lib/types";

interface AutomationTriggerProps {
  initialLastSynced: string;
  initialLogs: SyncRunLog[];
}

export function AutomationTrigger({
  initialLastSynced,
  initialLogs,
}: AutomationTriggerProps) {
  const [running, setRunning] = useState(false);
  const [lastSynced, setLastSynced] = useState(initialLastSynced);
  const [logs, setLogs] = useState<SyncRunLog[]>(initialLogs);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [isError, setIsError] = useState(false);
  const [cronSecret, setCronSecret] = useState("");
  const [showAuthInput, setShowAuthInput] = useState(false);

  async function triggerSync() {
    setRunning(true);
    setStatusMsg("");
    setIsError(false);
    try {
      const headers: Record<string, string> = {};
      if (cronSecret.trim()) {
        headers.Authorization = `Bearer ${cronSecret.trim()}`;
      }
      const res = await fetch("/api/cron/sync", { method: "POST", headers });
      const data = (await res.json()) as { ok?: boolean; log?: SyncRunLog; error?: string };
      if (!res.ok || !data.log) {
        setIsError(true);
        if (res.status === 401) {
          setShowAuthInput(true);
        }
        setStatusMsg(data.error || "Sync endpoint returned an error.");
        return;
      }
      setLastSynced(data.log.ranAt);
      setLogs((prev) => [data.log!, ...prev].slice(0, 15));
      setStatusMsg(
        `Sync completed (${data.log.status}): scanned ${data.log.modelsScanned} models, ${data.log.priceChangesDetected} price changes, ${data.log.newModelsAdded} new models.`
      );
    } catch {
      setIsError(true);
      setStatusMsg("Failed to call /api/cron/sync.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
              Live Upstream Ingestion
            </div>
            <h2 className="font-editorial mt-1 text-xl font-bold text-[#181715]">
              Catalog Auto-Sync Engine
            </h2>
            <p className="mt-1 text-xs text-[#6b665c]">
              Last synced at: <span className="font-mono text-[#181715]">{lastSynced}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAuthInput((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3.5 py-2.5 text-xs font-semibold text-[#37352f] hover:border-[#14532d]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#14532d]" />
              {showAuthInput ? "Hide Token" : "Auth Token"}
            </button>
            <button
              type="button"
              onClick={triggerSync}
              disabled={running}
              className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-5 py-2.5 text-sm font-semibold text-[#fffdf8] transition hover:bg-[#166534] disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${running ? "animate-spin" : ""}`} />
              {running ? "Syncing OpenRouter..." : "Run Live Sync Now"}
            </button>
          </div>
        </div>

        {showAuthInput && (
          <div className="mt-4 border-t border-[#ece4d5] pt-4">
            <label
              htmlFor="cron-secret-input"
              className="block text-xs font-medium text-[#5c574d]"
            >
              Production CRON_SECRET (kept in memory only, sent as Bearer token)
            </label>
            <input
              id="cron-secret-input"
              type="password"
              value={cronSecret}
              onChange={(e) => setCronSecret(e.target.value)}
              placeholder="Paste CRON_SECRET to authorize manual production sync..."
              autoComplete="off"
              className="mt-1.5 w-full max-w-md rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3.5 py-2 text-xs text-[#181715] focus:border-[#14532d] focus:outline-none"
            />
          </div>
        )}
      </div>

      {statusMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            isError
              ? "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
              : "border-[#cfe0d5] bg-[#e6f2ea] text-[#14532d]"
          }`}
        >
          {statusMsg}
        </div>
      )}

      <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm">
        <h3 className="font-editorial text-base font-bold text-[#181715]">Recent Sync Runs</h3>
        <div className="mt-4 space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-[#e2d9c8] bg-[#faf6ee] p-4 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2 font-semibold text-[#181715]">
                  {log.status === "success" ? (
                    <CheckCircle2 className="h-4 w-4 text-[#14532d]" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-[#b45309]" />
                  )}
                  <span>{log.source}</span>
                  <span className="font-mono text-[#6b665c]">{log.ranAt}</span>
                </div>
                <p className="mt-1 text-[#4a463f]">{log.notes}</p>
              </div>
              <div className="flex shrink-0 gap-3 font-mono text-[#37352f]">
                <span>Scanned: {log.modelsScanned}</span>
                <span>Diffs: {log.priceChangesDetected}</span>
                <span>New: {log.newModelsAdded}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
