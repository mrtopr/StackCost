import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const TRUSTED_PROVIDER_PREFIXES = {
  "openai/": { label: "OpenAI", openWeights: false },
  "anthropic/": { label: "Anthropic", openWeights: false },
  "google/": { label: "Google", openWeights: false },
  "deepseek/": { label: "DeepSeek", openWeights: true },
  "meta-llama/": { label: "Meta", openWeights: true },
  "qwen/": { label: "Alibaba Qwen", openWeights: true },
  "mistralai/": { label: "Mistral AI", openWeights: false },
  "x-ai/": { label: "xAI", openWeights: false },
};

function toSlug(id) {
  const short = id.includes("/") ? id.split("/")[1] : id;
  return short
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function roundPrice(val) {
  return Math.round(val * 1000) / 1000;
}

function cleanSummary(rawText, fallback) {
  if (!rawText || typeof rawText !== "string") return fallback;
  const plain = rawText
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= 220) return plain;
  const sentenceEnd = plain.slice(0, 220).lastIndexOf(". ");
  if (sentenceEnd > 80) {
    return plain.slice(0, sentenceEnd + 1);
  }
  const wordEnd = plain.slice(0, 210).lastIndexOf(" ");
  return `${plain.slice(0, wordEnd > 60 ? wordEnd : 210)}.`;
}

function isReadOnlyFsError(err) {
  const code = err?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

async function atomicWriteJson(filePath, data) {
  const dir = path.dirname(filePath);
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
    await fs.rename(tmpPath, filePath);
    return true;
  } catch (err) {
    await fs.unlink(tmpPath).catch(() => undefined);
    if (isReadOnlyFsError(err)) {
      return false;
    }
    throw err;
  }
}

export function resolveDataDir(rootDir = process.cwd()) {
  const override = process.env.STACKCOST_DATA_DIR?.trim();
  if (override) {
    return path.resolve(override);
  }
  return path.join(rootDir, "data");
}

/**
 * Shared live pricing sync runner used by both `/api/cron/sync` and `npm run sync`.
 * Fetches live LLM pricing from OpenRouter, computes diffs, updates catalog.json atomically,
 * and auto-publishes a structured long-form changelog post to updates.json when changes occur.
 */
export async function executeCatalogSync(rootDir = process.cwd(), sourceLabel = "OpenRouter Live API") {
  const dataDir = resolveDataDir(rootDir);
  const catalogPath = path.join(dataDir, "catalog.json");
  const updatesPath = path.join(dataDir, "updates.json");

  const catalog = JSON.parse(await fs.readFile(catalogPath, "utf-8"));
  const updates = JSON.parse(await fs.readFile(updatesPath, "utf-8"));
  const nowIso = new Date().toISOString();
  const todayDate = nowIso.slice(0, 10);

  try {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      headers: {
        Accept: "application/json",
        "User-Agent": "StackCost-SyncBot/1.0",
      },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`OpenRouter responded with HTTP ${res.status}`);
    }

    const json = await res.json();
    const remoteModels = Array.isArray(json.data) ? json.data : [];
    const byId = new Map();
    for (const rm of remoteModels) {
      if (rm?.id) byId.set(rm.id.toLowerCase(), rm);
    }

    let modelsUpdated = 0;
    let priceChangesDetected = 0;
    let newModelsAdded = 0;
    const changeSummaries = [];

    const updatedModels = catalog.aiModels.map((existing) => {
      const remote = byId.get(existing.id.toLowerCase());
      if (!remote || !remote.pricing) return existing;

      const rawIn = Number.parseFloat(remote.pricing.prompt ?? "");
      const rawOut = Number.parseFloat(remote.pricing.completion ?? "");
      if (!Number.isFinite(rawIn) || !Number.isFinite(rawOut) || rawIn < 0 || rawOut < 0) {
        return existing;
      }

      const liveIn = roundPrice(rawIn * 1_000_000);
      const liveOut = roundPrice(rawOut * 1_000_000);
      const liveCtx =
        remote.context_length && remote.context_length > 0
          ? remote.context_length
          : existing.contextWindow;

      if (
        Math.abs(liveIn - existing.inputPer1M) >= 0.01 ||
        Math.abs(liveOut - existing.outputPer1M) >= 0.01
      ) {
        priceChangesDetected++;
        changeSummaries.push(
          `${existing.name}: input $${existing.inputPer1M} -> $${liveIn}/1M, output $${existing.outputPer1M} -> $${liveOut}/1M`
        );
      }

      modelsUpdated++;
      return {
        ...existing,
        inputPer1M: liveIn,
        outputPer1M: liveOut,
        contextWindow: liveCtx,
        source: "openrouter",
        lastUpdated: todayDate,
      };
    });

    const existingIds = new Set(updatedModels.map((m) => m.id.toLowerCase()));
    const existingSlugs = new Set(updatedModels.map((m) => m.slug));

    for (const rm of remoteModels) {
      if (newModelsAdded >= 3) break;
      if (!rm?.id) continue;
      const lowerId = rm.id.toLowerCase();
      if (existingIds.has(lowerId)) continue;
      if (lowerId.includes(":free") || lowerId.includes(":extended")) continue;

      const prefixKey = Object.keys(TRUSTED_PROVIDER_PREFIXES).find((p) =>
        lowerId.startsWith(p)
      );
      if (!prefixKey || !rm.pricing) continue;

      const rawIn = Number.parseFloat(remotePriceOrEmpty(rm.pricing.prompt));
      const rawOut = Number.parseFloat(remotePriceOrEmpty(rm.pricing.completion));
      if (!Number.isFinite(rawIn) || !Number.isFinite(rawOut) || rawIn <= 0) continue;

      const slug = toSlug(rm.id);
      if (!slug || existingSlugs.has(slug)) continue;

      const providerMeta = TRUSTED_PROVIDER_PREFIXES[prefixKey];
      const liveIn = roundPrice(rawIn * 1_000_000);
      const liveOut = roundPrice(rawOut * 1_000_000);
      const ctx = rm.context_length && rm.context_length > 0 ? rm.context_length : 128000;
      const hasImage = rm.architecture?.input_modalities?.includes("image") ?? false;
      const isReasoning =
        lowerId.includes("o1") ||
        lowerId.includes("o3") ||
        lowerId.includes("r1") ||
        lowerId.includes("thinking");

      const rawName = typeof rm.name === "string" && rm.name.trim() ? rm.name : rm.id;
      const cleanName = rawName.replace(/^[^:]+:\s*/, "");
      const safeOfficialUrl = /^https:\/\/openrouter\.ai\/[a-zA-Z0-9._:/-]+$/.test(
        `https://openrouter.ai/${rm.id}`
      )
        ? `https://openrouter.ai/${rm.id}`
        : "https://openrouter.ai/models";
      updatedModels.push({
        id: rm.id,
        slug,
        name: cleanName,
        provider: providerMeta.label,
        inputPer1M: liveIn,
        outputPer1M: liveOut,
        contextWindow: ctx,
        speedTokensPerSec: 85,
        qualityScore: 82,
        openWeights: providerMeta.openWeights,
        reasoning: isReasoning,
        multimodal: hasImage,
        summary: cleanSummary(
          rm.description,
          `${cleanName} from ${providerMeta.label} with ${Math.round(ctx / 1000)}K context window at $${liveIn}/1M input and $${liveOut}/1M output tokens.`
        ),
        bestFor: ["API automation", "Production workloads"],
        officialUrl: safeOfficialUrl,
        source: "openrouter",
        lastUpdated: todayDate,
      });

      existingIds.add(lowerId);
      existingSlugs.add(slug);
      newModelsAdded++;
      changeSummaries.push(`New model indexed: ${rawName} ($${liveIn}/$${liveOut} per 1M tokens)`);
    }

    let persisted = true;
    if (priceChangesDetected > 0 || newModelsAdded > 0) {
      const postSlug = `automated-model-price-sync-${todayDate}-${Date.now().toString().slice(-4)}`;
      const newPost = {
        id: `upd-sync-${Date.now()}`,
        slug: postSlug,
        title: `AI Pricing & Release Digest (${todayDate}): ${priceChangesDetected} Rate Updates, ${newModelsAdded} Newly Tracked Models`,
        excerpt: `Automated OpenRouter endpoint audit scanned ${remoteModels.length} live models, verified ${modelsUpdated} tracked endpoints, and documented ${priceChangesDetected} pricing updates and ${newModelsAdded} new releases.`,
        category: newModelsAdded > 0 ? "Model Release" : "Price Drop",
        automated: true,
        author: "StackCost Automated Index Desk",
        publishedAt: nowIso,
        updatedAt: nowIso,
        readingTimeMin: 4,
        highlights: changeSummaries.slice(0, 6),
        bodyParagraphs: [
          `Our automated pricing pipeline audited ${remoteModels.length} live model endpoints and reconciled upstream rates against the StackCost AI Model Index.`,
          changeSummaries.length > 0
            ? `Key catalog diffs captured during this run: ${changeSummaries.slice(0, 5).join("; ")}.`
            : "All tracked model rates remain unchanged against upstream billing feeds.",
          "Updated token rates are live immediately across our AI Model comparison matrix, head-to-head pages, and interactive API vs. Self-Hosted GPU ROI calculator.",
        ],
        sections: [
          {
            id: "what-changed",
            heading: "Verified Pricing & Release Changes",
            paragraphs: [
              `During the ${todayDate} automated sweep across ${remoteModels.length} upstream endpoints, StackCost cross-checked per-million-token prompt and completion fees alongside maximum context window limits.`,
              "Whenever a provider lowers token rates or introduces a batch tier, downstream SaaS unit economics shift immediately—often moving the break-even threshold against dedicated GPU rentals higher.",
            ],
            bullets: changeSummaries.slice(0, 6),
            callout:
              "Tip: Compare updated 10M-input / 2M-output monthly costs inside our interactive ROI calculator before renewing reserved compute.",
          },
          {
            id: "engineering-impact",
            heading: "How Engineering Teams Should Respond",
            paragraphs: [
              "When new mid-priced or open-weights models enter the catalog, benchmark them on a 50-example golden dataset from your actual production logs before migrating traffic.",
              "If batch variants were added (typically priced at 50% of synchronous endpoints), move overnight enrichment, embedding, and evaluation pipelines onto batch queues immediately.",
            ],
          },
        ],
        relatedLinks: [
          { label: "View Updated AI Model Pricing", href: "/ai-models" },
          { label: "Recalculate Your Monthly LLM Spend", href: "/calculators" },
        ],
      };

      const wroteUpdates = await atomicWriteJson(
        updatesPath,
        [newPost, ...updates].slice(0, 40)
      );
      if (!wroteUpdates) persisted = false;
    }

    const log = {
      id: `sync-${Date.now()}`,
      ranAt: nowIso,
      source: sourceLabel,
      status: "success",
      modelsScanned: remoteModels.length,
      modelsUpdated,
      priceChangesDetected,
      newModelsAdded,
      persisted,
      notes: !persisted
        ? "Live feed verified, but data directory is read-only; run `npm run sync` in CI/writable storage to persist JSON updates."
        : changeSummaries.length > 0
          ? changeSummaries.slice(0, 3).join(" | ")
          : "Live sync verified; all tracked prices match upstream feed.",
    };

    catalog.lastSyncedAt = nowIso;
    catalog.aiModels = updatedModels;
    catalog.syncLogs = [log, ...(catalog.syncLogs || [])].slice(0, 20);
    const wroteCatalog = await atomicWriteJson(catalogPath, catalog);
    if (!wroteCatalog) {
      log.persisted = false;
      log.notes =
        "Live feed verified, but data directory is read-only; run `npm run sync` in CI/writable storage to persist JSON updates.";
    }
    return log;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown network error";
    const log = {
      id: `sync-${Date.now()}`,
      ranAt: nowIso,
      source: `${sourceLabel} (Fallback)`,
      status: "fallback",
      modelsScanned: catalog.aiModels.length,
      modelsUpdated: 0,
      priceChangesDetected: 0,
      newModelsAdded: 0,
      persisted: true,
      notes: `Kept cached catalog intact (${message}).`,
    };
    catalog.syncLogs = [log, ...(catalog.syncLogs || [])].slice(0, 20);
    const wroteCatalog = await atomicWriteJson(catalogPath, catalog).catch(() => false);
    if (!wroteCatalog) {
      log.persisted = false;
    }
    return log;
  }
}

function remotePriceOrEmpty(val) {
  return val ?? "";
}
