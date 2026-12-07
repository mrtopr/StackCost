import { executeCatalogSync } from "../src/lib/openrouter-core.mjs";

async function main() {
  console.log("[StackCost Sync] Starting live catalog sync...");
  const log = await executeCatalogSync(process.cwd(), "CLI OpenRouter Sync");
  console.log(
    `[StackCost Sync] status=${log.status} scanned=${log.modelsScanned} updated=${log.modelsUpdated} changes=${log.priceChangesDetected} new=${log.newModelsAdded}`
  );
  console.log(`[StackCost Sync] notes: ${log.notes}`);
}

main().catch((err) => {
  console.error("[StackCost Sync] Failed:", err);
  process.exit(1);
});
