import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import type {
  AiModel,
  CatalogData,
  GpuOffer,
  SaasTool,
  UpdatePost,
} from "./types";
export {
  formatContextWindow,
  formatTokenPrice,
  formatUsd,
  safeDate,
} from "./format";

export class ReadOnlyStorageError extends Error {
  constructor(message = "Storage directory is read-only in this environment.") {
    super(message);
    this.name = "ReadOnlyStorageError";
  }
}

export function getDataDir(): string {
  const override = process.env.STACKCOST_DATA_DIR?.trim();
  if (override) {
    return path.resolve(override);
  }
  return path.join(process.cwd(), "data");
}

function getPaths() {
  const dir = getDataDir();
  return {
    dir,
    catalog: path.join(dir, "catalog.json"),
    updates: path.join(dir, "updates.json"),
    guides: path.join(dir, "guides.json"),
    subscribers: path.join(dir, "subscribers.json"),
  };
}

// Per-file write serialization queue to prevent concurrent read-modify-write races
const writeQueues = new Map<string, Promise<unknown>>();

function enqueueWrite<T>(key: string, task: () => Promise<T>): Promise<T> {
  const prev = writeQueues.get(key) ?? Promise.resolve();
  const next = prev.catch(() => undefined).then(task);
  writeQueues.set(key, next);
  next.finally(() => {
    if (writeQueues.get(key) === next) {
      writeQueues.delete(key);
    }
  });
  return next;
}

function isReadOnlyFsError(err: unknown): boolean {
  const code = (err as NodeJS.ErrnoException | undefined)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  const dir = path.dirname(filePath);
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
    await fs.rename(tmpPath, filePath);
  } catch (err) {
    await fs.unlink(tmpPath).catch(() => undefined);
    if (isReadOnlyFsError(err)) {
      throw new ReadOnlyStorageError(
        `Cannot write to ${dir}: filesystem is read-only.`
      );
    }
    throw err;
  }
}

// mtime-validated in-memory cache so SSR skips redundant disk reads & JSON.parse calls
// while instantly reflecting any update written by sync or CLI.
let catalogCache: { path: string; mtimeMs: number; data: CatalogData } | null = null;
let updatesCache: {
  updatesPath: string;
  guidesPath: string;
  updatesMtime: number;
  guidesMtime: number;
  data: UpdatePost[];
} | null = null;

async function readBundledJson<T>(name: string): Promise<T> { try { const { getCloudflareContext } = await import("@opennextjs/cloudflare"); const env = getCloudflareContext().env as { ASSETS?: { fetch: (input: string) => Promise<Response> } }; if (env.ASSETS) { const res = await env.ASSETS.fetch(`https://assets.local/data/${name}`); if (res.ok) return (await res.json()) as T; } } catch { /* not on Cloudflare */ } const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, ""); if (!base) throw new Error(`Bundled data file ${name} is unavailable`); const res = await fetch(`${base}/data/${name}`); if (!res.ok) throw new Error(`Bundled data file ${name} returned ${res.status}`); return (await res.json()) as T; }  async function readCatalogFromDisk(): Promise<CatalogData> {   try {
async function readCatalogFromDisk(): Promise<CatalogData> { try { const filePath = getPaths().catalog;
  const stat = await fs.stat(filePath);
  if (
    catalogCache &&
    catalogCache.path === filePath &&
    catalogCache.mtimeMs === stat.mtimeMs
  ) {
    return catalogCache.data;
  }
  const raw = await fs.readFile(filePath, "utf-8");
  const parsed = JSON.parse(raw) as CatalogData;
  catalogCache = { path: filePath, mtimeMs: stat.mtimeMs, data: parsed };
  return parsed; } catch { return readBundledJson<CatalogData>("catalog.json"); }
}

async function readUpdatesFromDisk(): Promise<UpdatePost[]> { try {
  const { updates: filePath, guides: guidesPath } = getPaths();
  const [stat, guidesStat] = await Promise.all([
    fs.stat(filePath),
    fs.stat(guidesPath).catch(() => null),
  ]);
  const guidesMtime = guidesStat?.mtimeMs ?? 0;
  if (
    updatesCache &&
    updatesCache.updatesPath === filePath &&
    updatesCache.guidesPath === guidesPath &&
    updatesCache.updatesMtime === stat.mtimeMs &&
    updatesCache.guidesMtime === guidesMtime
  ) {
    return updatesCache.data;
  }
  const raw = await fs.readFile(filePath, "utf-8");
  const posts = JSON.parse(raw) as UpdatePost[];
  if (guidesStat) {
    const rawGuides = await fs.readFile(guidesPath, "utf-8");
    const guides = JSON.parse(rawGuides) as UpdatePost[];
    if (Array.isArray(guides)) {
      posts.push(...guides);
    }
  }
  const sorted = posts.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  updatesCache = {
    updatesPath: filePath,
    guidesPath,
    updatesMtime: stat.mtimeMs,
    guidesMtime,
    data: sorted,
  };
  return sorted; } catch { const posts = await readBundledJson<UpdatePost[]>("updates.json"); try { const guides = await readBundledJson<UpdatePost[]>("guides.json"); if (Array.isArray(guides)) posts.push(...guides); } catch { /* guides optional */ } return posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()); }
}

export const getCatalog = cache(readCatalogFromDisk);
export const getUpdates = cache(readUpdatesFromDisk);

export function invalidateStoreCache(): void {
  catalogCache = null;
  updatesCache = null;
}

export async function saveCatalog(catalog: CatalogData): Promise<void> {
  const filePath = getPaths().catalog;
  await enqueueWrite(filePath, async () => {
    await atomicWriteJson(filePath, catalog);
    catalogCache = null;
  });
}

export async function saveUpdates(updates: UpdatePost[]): Promise<void> {
  const filePath = getPaths().updates;
  await enqueueWrite(filePath, async () => {
    await atomicWriteJson(filePath, updates);
    updatesCache = null;
  });
}

export async function getAiModelBySlug(slug: string): Promise<AiModel | undefined> {
  const catalog = await getCatalog();
  return catalog.aiModels.find((m) => m.slug === slug);
}

export async function getGpuOfferBySlug(slug: string): Promise<GpuOffer | undefined> {
  const catalog = await getCatalog();
  return catalog.gpuOffers.find((g) => g.slug === slug);
}

export async function getSaasToolBySlug(slug: string): Promise<SaasTool | undefined> {
  const catalog = await getCatalog();
  return catalog.saasTools.find((s) => s.slug === slug);
}

export async function getUpdateBySlug(slug: string): Promise<UpdatePost | undefined> {
  const updates = await getUpdates();
  return updates.find((u) => u.slug === slug);
}

export interface ComparisonPair {
  slug: string;
  modelA: AiModel;
  modelB: AiModel;
}

export async function getPopularComparisonPairs(): Promise<ComparisonPair[]> {
  const catalog = await getCatalog();
  const topModels = [...catalog.aiModels]
    .sort((a, b) => b.qualityScore - a.qualityScore)
    .slice(0, 6);

  const pairs: ComparisonPair[] = [];
  for (let i = 0; i < topModels.length; i++) {
    for (let j = i + 1; j < topModels.length; j++) {
      const modelA = topModels[i];
      const modelB = topModels[j];
      pairs.push({
        slug: `${modelA.slug}-vs-${modelB.slug}`,
        modelA,
        modelB,
      });
    }
  }
  return pairs;
}

export async function parseComparisonSlug(
  slug: string
): Promise<ComparisonPair | undefined> {
  const catalog = await getCatalog();
  const parts = slug.split("-vs-");
  if (parts.length < 2) return undefined;

  // Try splitting at any "-vs-" boundary in case a future model slug contains "-vs-"
  for (let i = 1; i < parts.length; i++) {
    const slugA = parts.slice(0, i).join("-vs-");
    const slugB = parts.slice(i).join("-vs-");
    const modelA = catalog.aiModels.find((m) => m.slug === slugA);
    const modelB = catalog.aiModels.find((m) => m.slug === slugB);
    if (modelA && modelB && modelA.slug !== modelB.slug) {
      return { slug, modelA, modelB };
    }
  }
  return undefined;
}

export interface SubscriberRecord {
  email: string;
  subscribedAt: string;
  source: string;
}

export async function addSubscriber(
  email: string,
  source = "website"
): Promise<{ alreadySubscribed: boolean }> {
  const subscribersPath = getPaths().subscribers;
  return enqueueWrite(subscribersPath, async () => {
    let list: SubscriberRecord[] = [];
    try {
      const raw = await fs.readFile(subscribersPath, "utf-8");
      const parsed = JSON.parse(raw);
      list = Array.isArray(parsed) ? (parsed as SubscriberRecord[]) : [];
    } catch (err) {
      const code = (err as NodeJS.ErrnoException | undefined)?.code;
      if (code && code !== "ENOENT") {
        // Ignore parse issues only if file doesn't exist; otherwise rethrow unexpected errors
        if (!(err instanceof SyntaxError)) {
          throw err;
        }
      }
      list = [];
    }

    const normalized = email.trim().toLowerCase();
    if (list.some((s) => s.email === normalized)) {
      return { alreadySubscribed: true };
    }

    list.push({
      email: normalized,
      subscribedAt: new Date().toISOString(),
      source,
    });
    await atomicWriteJson(subscribersPath, list);
    return { alreadySubscribed: false };
  });
}

export async function removeSubscriber(
  email: string
): Promise<{ removed: boolean }> {
  const subscribersPath = getPaths().subscribers;
  return enqueueWrite(subscribersPath, async () => {
    let list: SubscriberRecord[] = [];
    try {
      const raw = await fs.readFile(subscribersPath, "utf-8");
      const parsed = JSON.parse(raw);
      list = Array.isArray(parsed) ? (parsed as SubscriberRecord[]) : [];
    } catch (err) {
      const code = (err as NodeJS.ErrnoException | undefined)?.code;
      if (code === "ENOENT") {
        return { removed: false };
      }
      if (!(err instanceof SyntaxError)) {
        throw err;
      }
      return { removed: false };
    }

    const normalized = email.trim().toLowerCase();
    const filtered = list.filter((s) => s.email !== normalized);
    if (filtered.length === list.length) {
      return { removed: false };
    }

    await atomicWriteJson(subscribersPath, filtered);
    return { removed: true };
  });
}
