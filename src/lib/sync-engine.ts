import { invalidateStoreCache } from "./store";
import { executeCatalogSync } from "./openrouter-core.mjs";
import type { SyncRunLog } from "./types";

export async function runAutomatedSync(): Promise<SyncRunLog> {
  const log = (await executeCatalogSync(
    process.cwd(),
    "OpenRouter Live API"
  )) as SyncRunLog;
  invalidateStoreCache();
  return log;
}
