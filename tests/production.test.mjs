import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  formatContextWindow,
  formatTokenPrice,
  formatUsd,
  safeDate,
} from "../src/lib/format.ts";
import {
  checkRateLimit,
  isCronAuthorized,
  isSafeWebhookUrl,
  isSameOriginRequest,
  safeJsonLdStringify,
} from "../src/lib/security.ts";
import { buildAffiliateUrl, sanitizeHttpUrl } from "../src/lib/site-config.ts";
import { buildCspHeader } from "../src/lib/csp.ts";
import { executeCatalogSync } from "../src/lib/openrouter-core.mjs";

const ROOT = process.cwd();

test("formatters handle 2-decimal, 3-decimal, sub-cent, and invalid inputs", () => {
  assert.equal(formatTokenPrice(2.5), "$2.50");
  assert.equal(formatTokenPrice(0.257), "$0.257");
  assert.equal(formatTokenPrice(0.06), "$0.06");
  assert.equal(formatTokenPrice(0.005), "$0.005");
  assert.equal(formatTokenPrice(0), "$0.00");
  assert.equal(formatTokenPrice(Number.NaN), "$0.00");

  assert.equal(formatUsd(0.004), "$0.0040");
  assert.equal(formatUsd(12.345), "$12.35");

  assert.equal(formatContextWindow(1_000_000), "1M");
  assert.equal(formatContextWindow(1_050_000), "1.1M");
  assert.equal(formatContextWindow(128_000), "128K");

  assert.equal(safeDate("2026-12-05T18:23:06.194Z").getUTCFullYear(), 2026);
  assert.ok(!Number.isNaN(safeDate("not-a-date").getTime()));
});

test("isCronAuthorized fails closed in production and validates Bearer tokens", () => {
  // Missing secret in production must be rejected
  assert.deepEqual(isCronAuthorized(null, "", "production"), {
    authorized: false,
    misconfigured: true,
  });
  assert.deepEqual(isCronAuthorized("Bearer anything", undefined, "production"), {
    authorized: false,
    misconfigured: true,
  });

  // Missing secret in development is permitted
  assert.deepEqual(isCronAuthorized(null, "", "development"), {
    authorized: true,
    misconfigured: false,
  });

  // Valid Bearer token succeeds; wrong token or non-Bearer fails
  assert.deepEqual(isCronAuthorized("Bearer super-secret", "super-secret", "production"), {
    authorized: true,
    misconfigured: false,
  });
  assert.deepEqual(isCronAuthorized("Bearer wrong-secret", "super-secret", "production"), {
    authorized: false,
    misconfigured: false,
  });
  assert.deepEqual(isCronAuthorized("Basic super-secret", "super-secret", "production"), {
    authorized: false,
    misconfigured: false,
  });
});

test("checkRateLimit enforces max requests per window", () => {
  const key = `test-ip-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 60_000).allowed, true);
  const third = checkRateLimit(key, 2, 60_000);
  assert.equal(third.allowed, false);
  assert.ok(third.retryAfterSec >= 1);
});

test("buildAffiliateUrl appends UTM parameters safely without overwriting existing ones", () => {
  const tagged = buildAffiliateUrl("https://www.runpod.io/", "gpu-test");
  const u = new URL(tagged);
  assert.equal(u.searchParams.get("utm_source"), "stackcost");
  assert.equal(u.searchParams.get("utm_medium"), "referral");
  assert.equal(u.searchParams.get("utm_campaign"), "gpu-test");

  const preserved = buildAffiliateUrl("https://example.com/?utm_source=partner", "cmp");
  assert.equal(new URL(preserved).searchParams.get("utm_source"), "partner");
  assert.equal(buildAffiliateUrl("not a url"), "#");
  assert.equal(buildAffiliateUrl("javascript:alert(1)"), "#");
  assert.equal(buildAffiliateUrl("data:text/html,<script>alert(1)</script>"), "#");
  assert.equal(sanitizeHttpUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeHttpUrl("https://stackcost.io/ai-models"), "https://stackcost.io/ai-models");
});

test("safeJsonLdStringify escapes HTML breakouts and Unicode line separators", () => {
  const raw = safeJsonLdStringify({
    name: "</script><script>alert('xss')&</script>\u2028\u2029",
  });
  assert.ok(!raw.includes("</script>"));
  assert.ok(!raw.includes("<"));
  assert.ok(!raw.includes(">"));
  assert.ok(!raw.includes("&"));
  assert.ok(raw.includes("\\u003c/script\\u003e"));
  assert.ok(raw.includes("\\u2028"));
  assert.ok(raw.includes("\\u2029"));
});

test("CSRF origin check and SSRF webhook guard enforce strict boundaries", () => {
  assert.equal(
    isSameOriginRequest("https://stackcost.io", "stackcost.io", "https://stackcost.io"),
    true
  );
  assert.equal(
    isSameOriginRequest("https://evil.example", "stackcost.io", "https://stackcost.io"),
    false
  );
  assert.equal(isSameOriginRequest(null, "stackcost.io", "https://stackcost.io"), true);

  assert.equal(isSafeWebhookUrl("https://hooks.example.com/newsletter"), true);
  assert.equal(isSafeWebhookUrl("http://hooks.example.com/newsletter"), false);
  assert.equal(isSafeWebhookUrl("https://127.0.0.1/hook"), false);
  assert.equal(isSafeWebhookUrl("https://169.254.169.254/latest/meta-data"), false);
  assert.equal(isSafeWebhookUrl("https://10.0.0.5/hook"), false);
  assert.equal(isSafeWebhookUrl("https://192.168.1.1/hook"), false);
});

test("buildCspHeader produces strict nonce CSP in production without unsafe-eval", () => {
  const prodCsp = buildCspHeader("abc123==", { isDev: false, hasAdsense: false });
  assert.ok(prodCsp.includes("script-src 'self' 'nonce-abc123==' 'strict-dynamic'"));
  assert.ok(!prodCsp.includes("'unsafe-eval'"));
  assert.ok(prodCsp.includes("frame-ancestors 'none'"));
  assert.ok(prodCsp.includes("object-src 'none'"));
  assert.ok(prodCsp.includes("upgrade-insecure-requests"));
  assert.ok(!prodCsp.includes("googlesyndication"));

  const devCsp = buildCspHeader("abc123==", { isDev: true, hasAdsense: true });
  assert.ok(devCsp.includes("'unsafe-eval'"));
  assert.ok(devCsp.includes("https://pagead2.googlesyndication.com"));
});

test("catalog.json and updates.json pass production integrity invariants", async () => {
  const catalog = JSON.parse(
    await fs.readFile(path.join(ROOT, "data", "catalog.json"), "utf-8")
  );
  const updates = JSON.parse(
    await fs.readFile(path.join(ROOT, "data", "updates.json"), "utf-8")
  );

  assert.ok(!Number.isNaN(new Date(catalog.lastSyncedAt).getTime()));
  assert.ok(catalog.aiModels.length >= 30);
  assert.ok(catalog.gpuOffers.length >= 25);
  assert.ok(catalog.domainPricing.length >= 35);
  assert.ok(catalog.saasTools.length >= 25);
  assert.ok(updates.length >= 27);

  const modelSlugs = new Set();
  for (const m of catalog.aiModels) {
    assert.ok(m.id && m.slug && m.name && m.provider);
    assert.ok(!modelSlugs.has(m.slug), `Duplicate model slug: ${m.slug}`);
    modelSlugs.add(m.slug);
    assert.ok(m.inputPer1M >= 0 && m.outputPer1M >= 0);
    assert.ok(m.contextWindow > 0);
    assert.doesNotThrow(() => new URL(m.officialUrl));
  }

  const gpuSlugs = new Set();
  for (const g of catalog.gpuOffers) {
    assert.ok(g.id && g.slug && g.gpuName && g.provider);
    assert.ok(!gpuSlugs.has(g.slug), `Duplicate GPU slug: ${g.slug}`);
    gpuSlugs.add(g.slug);
    assert.ok(g.hourlyUsd > 0 && g.vramGb > 0);
    assert.doesNotThrow(() => new URL(g.affiliateUrl));
  }

  const saasSlugs = new Set();
  for (const s of catalog.saasTools) {
    assert.ok(s.id && s.slug && s.name && s.category);
    assert.ok(!saasSlugs.has(s.slug), `Duplicate SaaS slug: ${s.slug}`);
    saasSlugs.add(s.slug);
    assert.ok(s.startingPriceUsd >= 0);
    assert.doesNotThrow(() => new URL(s.affiliateUrl));
  }

  const updateSlugs = new Set();
  for (const u of updates) {
    assert.ok(u.id && u.slug && u.title && u.excerpt);
    assert.ok(!updateSlugs.has(u.slug), `Duplicate update slug: ${u.slug}`);
    updateSlugs.add(u.slug);
    assert.ok(!Number.isNaN(new Date(u.publishedAt).getTime()));
    assert.ok(Array.isArray(u.highlights) && u.highlights.length > 0);
    assert.ok(Array.isArray(u.bodyParagraphs) && u.bodyParagraphs.length > 0);
    assert.ok(u.coverImage && u.coverImage.startsWith("/images/blog/"), `Missing coverImage on ${u.slug}`);
    await fs.access(path.join(ROOT, "public", u.coverImage));
    assert.ok(Array.isArray(u.references) && u.references.length > 0, `Missing references on ${u.slug}`);
    for (const ref of u.references) {
      assert.ok(ref.title && ref.publisher);
      const parsed = new URL(ref.url);
      assert.ok(parsed.protocol === "https:" || parsed.protocol === "http:");
    }
  }

  // Long-form guides bundle (data/guides.json) must satisfy the same invariants.
  let guides = [];
  try {
    guides = JSON.parse(
      await fs.readFile(path.join(ROOT, "data", "guides.json"), "utf-8")
    );
  } catch {
    guides = [];
  }
  for (const g of guides) {
    assert.ok(g.id && g.slug && g.title && g.excerpt, `Malformed guide: ${g.slug}`);
    assert.ok(!updateSlugs.has(g.slug), `Guide slug collides with update slug: ${g.slug}`);
    updateSlugs.add(g.slug);
    assert.ok(!Number.isNaN(new Date(g.publishedAt).getTime()));
    assert.ok(Array.isArray(g.highlights) && g.highlights.length >= 3);
    assert.ok(Array.isArray(g.sections) && g.sections.length >= 5, `Too few sections: ${g.slug}`);
    const sectionIds = new Set();
    for (const sec of g.sections) {
      assert.ok(sec.id && !sectionIds.has(sec.id), `Bad section id in ${g.slug}`);
      sectionIds.add(sec.id);
      assert.ok(Array.isArray(sec.paragraphs) && sec.paragraphs.length > 0);
      if (sec.diagram) {
        const nodeIds = new Set(sec.diagram.nodes.map((n) => n.id));
        assert.ok(nodeIds.size >= 3, `Diagram too small in ${g.slug}`);
        for (const edge of sec.diagram.edges || []) {
          assert.ok(nodeIds.has(edge.from) && nodeIds.has(edge.to), `Bad edge in ${g.slug}`);
        }
      }
    }
    assert.ok(Array.isArray(g.faqs) && g.faqs.length >= 3);
    assert.ok(g.coverImage && g.coverImage.startsWith("/images/blog/"), `Missing coverImage on ${g.slug}`);
    await fs.access(path.join(ROOT, "public", g.coverImage));
    assert.ok(Array.isArray(g.references) && g.references.length >= 3, `Missing references on ${g.slug}`);
    for (const ref of g.references) {
      assert.ok(ref.title && ref.publisher);
      const parsed = new URL(ref.url);
      assert.ok(parsed.protocol === "https:" || parsed.protocol === "http:");
    }
  }
});

test("executeCatalogSync updates pricing atomically and falls back cleanly on network failure", async () => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), "stackcost-sync-test-"));
  const tmpData = path.join(tmpRoot, "data");
  await fs.mkdir(tmpData, { recursive: true });
  await fs.copyFile(
    path.join(ROOT, "data", "catalog.json"),
    path.join(tmpData, "catalog.json")
  );
  await fs.copyFile(
    path.join(ROOT, "data", "updates.json"),
    path.join(tmpData, "updates.json")
  );

  const origFetch = globalThis.fetch;
  try {
    // 1. Mock successful upstream OpenRouter response with a price change + new model
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          data: [
            {
              id: "openai/gpt-4o",
              name: "OpenAI: GPT-4o",
              context_length: 128000,
              pricing: { prompt: "0.000002", completion: "0.000008" },
            },
            {
              id: "x-ai/grok-test-model",
              name: "xAI: Grok Test Model",
              context_length: 256000,
              description: "Fast reasoning model for test verification.",
              pricing: { prompt: "0.000001", completion: "0.000003" },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );

    const okLog = await executeCatalogSync(tmpRoot, "Test Mock API");
    assert.equal(okLog.status, "success");
    assert.equal(okLog.priceChangesDetected, 1);
    assert.equal(okLog.newModelsAdded, 1);
    assert.equal(okLog.persisted, true);

    const updatedCatalog = JSON.parse(
      await fs.readFile(path.join(tmpData, "catalog.json"), "utf-8")
    );
    const gpt4o = updatedCatalog.aiModels.find((m) => m.id === "openai/gpt-4o");
    assert.equal(gpt4o.inputPer1M, 2);
    assert.equal(gpt4o.outputPer1M, 8);
    assert.ok(updatedCatalog.aiModels.some((m) => m.id === "x-ai/grok-test-model"));

    // 2. Mock upstream failure -> graceful fallback without throwing
    globalThis.fetch = async () => {
      throw new Error("Simulated upstream timeout");
    };
    const fallbackLog = await executeCatalogSync(tmpRoot, "Test Mock API");
    assert.equal(fallbackLog.status, "fallback");
    assert.match(fallbackLog.notes, /Simulated upstream timeout/);
  } finally {
    globalThis.fetch = origFetch;
    await fs.rm(tmpRoot, { recursive: true, force: true });
  }
});
