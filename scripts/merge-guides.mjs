#!/usr/bin/env node
/**
 * Merge and validate the long-form guide files in data/guides/*.json
 * into the single data/guides.json bundle consumed by the site.
 *
 * Usage:
 *   node scripts/merge-guides.mjs           # validate + write data/guides.json
 *   node scripts/merge-guides.mjs --check   # validate only
 */
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const GUIDES_DIR = path.join(ROOT, "data", "guides");
const OUTPUT = path.join(ROOT, "data", "guides.json");
const UPDATES = path.join(ROOT, "data", "updates.json");
const TOPICS = path.join(ROOT, "data", "guide-topics.json");
const CHECK_ONLY = process.argv.includes("--check");

const CATEGORIES = new Set([
  "AI & Agents",
  "Tech Guide",
  "Databases & RAG",
  "Cloud & DevOps",
  "Security & Auth",
  "Web & Systems",
  "Price Drop",
  "Model Release",
  "GPU & Cloud",
]);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const errors = [];
const warnings = [];

function err(file, message) {
  errors.push(`${file}: ${message}`);
}
function warn(file, message) {
  warnings.push(`${file}: ${message}`);
}

function countWords(post) {
  const chunks = [
    post.title,
    post.excerpt,
    ...(post.bodyParagraphs || []),
    ...(post.sections || []).flatMap((s) => [
      s.heading,
      ...(s.paragraphs || []),
      ...(s.bullets || []),
      ...(s.table ? s.table.rows.flat() : []),
      ...(s.callout ? [s.callout] : []),
    ]),
    ...(post.faqs || []).flatMap((f) => [f.question, f.answer]),
  ];
  return chunks.join(" ").split(/\s+/).filter(Boolean).length;
}

function validatePost(post, file, seenSlugs) {
  const label = `${file}${post?.slug ? ` [${post.slug}]` : ""}`;
  if (!post || typeof post !== "object") return err(file, "not a JSON object");

  for (const field of ["id", "slug", "title", "excerpt", "category", "publishedAt", "coverImage"]) {
    if (!post[field] || typeof post[field] !== "string") {
      err(label, `missing or invalid "${field}"`);
    }
  }
  if (post.slug) {
    if (!SLUG_RE.test(post.slug)) err(label, "slug must be kebab-case");
    if (seenSlugs.has(post.slug)) err(label, `duplicate slug "${post.slug}"`);
    seenSlugs.add(post.slug);
  }
  if (post.category && !CATEGORIES.has(post.category)) {
    err(label, `unknown category "${post.category}"`);
  }
  if (post.publishedAt && Number.isNaN(new Date(post.publishedAt).getTime())) {
    err(label, "invalid publishedAt date");
  }
  if (post.coverImage && !post.coverImage.startsWith("/images/blog/")) {
    err(label, "coverImage must live under /images/blog/");
  }
  if (post.automated !== false) warn(label, "guide should set automated: false");
  if (!Array.isArray(post.highlights) || post.highlights.length < 3) {
    err(label, "needs at least 3 highlights");
  }
  if (!Array.isArray(post.bodyParagraphs) || post.bodyParagraphs.length < 2) {
    err(label, "needs at least 2 intro bodyParagraphs");
  }
  if (!Array.isArray(post.sections) || post.sections.length < 5) {
    err(label, "needs at least 5 sections");
  } else {
    const ids = new Set();
    let hasDiagram = false;
    for (const [i, sec] of post.sections.entries()) {
      if (!sec.id || !SLUG_RE.test(sec.id)) err(label, `section ${i + 1} needs a kebab-case id`);
      if (sec.id && ids.has(sec.id)) err(label, `duplicate section id "${sec.id}"`);
      ids.add(sec.id);
      if (!sec.heading) err(label, `section ${i + 1} missing heading`);
      if (!Array.isArray(sec.paragraphs) || sec.paragraphs.length < 1) {
        err(label, `section "${sec.heading || i + 1}" needs paragraphs`);
      }
      if (sec.table) {
        const { headers, rows } = sec.table;
        if (!Array.isArray(headers) || headers.length < 2) err(label, `table in "${sec.heading}" needs headers`);
        for (const row of rows || []) {
          if (row.length !== headers.length) err(label, `table row width mismatch in "${sec.heading}"`);
        }
      }
      if (sec.diagram) {
        hasDiagram = true;
        const nodes = sec.diagram.nodes || [];
        if (nodes.length < 3) err(label, `diagram in "${sec.heading}" needs at least 3 nodes`);
        const nodeIds = new Set(nodes.map((n) => n.id));
        if (nodeIds.size !== nodes.length) err(label, `diagram in "${sec.heading}" has duplicate node ids`);
        for (const edge of sec.diagram.edges || []) {
          if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
            err(label, `diagram edge ${edge.from}->${edge.to} references unknown node`);
          }
        }
      }
    }
    if (!hasDiagram) err(label, "needs at least one section with a flowchart diagram");
  }
  if (!Array.isArray(post.faqs) || post.faqs.length < 3) {
    err(label, "needs at least 3 FAQs");
  } else {
    for (const faq of post.faqs) {
      if (!faq.question || !faq.answer) err(label, "FAQ entries need question and answer");
    }
  }
  if (!Array.isArray(post.references) || post.references.length < 3) {
    err(label, "needs at least 3 references");
  } else {
    for (const ref of post.references) {
      if (!ref.title || !ref.publisher) err(label, "reference needs title and publisher");
      try {
        const u = new URL(ref.url);
        if (!["https:", "http:"].includes(u.protocol)) throw new Error("bad protocol");
      } catch {
        err(label, `invalid reference URL "${ref.url}"`);
      }
    }
  }
  const words = countWords(post);
  if (words < 1000) err(label, `too short: ${words} words (min 1000)`);
  else if (words < 1400) warn(label, `only ${words} words (target 1400+)`);
}

async function readJson(file) {
  return JSON.parse(await fs.readFile(file, "utf-8"));
}

async function main() {
  let files = [];
  try {
    files = (await fs.readdir(GUIDES_DIR)).filter((f) => f.endsWith(".json")).sort();
  } catch {
    console.log("No data/guides directory found.");
    return;
  }

  const updates = await readJson(UPDATES).catch(() => []);
  const seenSlugs = new Set(updates.map((u) => u.slug));
  const posts = [];

  for (const file of files) {
    const full = path.join(GUIDES_DIR, file);
    let parsed;
    try {
      parsed = await readJson(full);
    } catch (e) {
      err(file, `invalid JSON: ${e.message}`);
      continue;
    }
    const entries = Array.isArray(parsed) ? parsed : [parsed];
    for (const entry of entries) {
      if (!entry || typeof entry !== "object") {
        err(file, "entry is not an object");
        continue;
      }
      if (entry.slug && !entry.id) entry.id = `guide-${entry.slug}`;
      if (entry.slug && !entry.coverImage) entry.coverImage = `/images/blog/guide-${entry.slug}.svg`;
      if (!entry.author) entry.author = "StackCost Research Team";
      if (entry.automated === undefined) entry.automated = false;
      if (!entry.updatedAt) entry.updatedAt = entry.publishedAt;
      if (!entry.readingTimeMin) entry.readingTimeMin = Math.max(6, Math.ceil(countWords(entry) / 220));
      if (!entry.relatedLinks) entry.relatedLinks = [{ label: "Browse the AI & Agent Guide Index", href: "/blog" }];
      validatePost(entry, file, seenSlugs);
      const mapPath = path.join(ROOT, "public", "images", "blog", `guide-${entry.slug}-map.svg`);
      const hasMap = await fs.access(mapPath).then(() => true).catch(() => false);
      if (hasMap && entry.sections && !entry.sections.some((s) => s.figure)) {
        const target = entry.sections[Math.min(1, entry.sections.length - 1)];
        target.figure = {
          src: `/images/blog/guide-${entry.slug}-map.svg`,
          alt: `Concept map for ${entry.title}`,
          caption: "Concept map: how the main ideas in this guide connect.",
        };
      }
      posts.push(entry);
    }
  }

  posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const topics = await readJson(TOPICS).catch(() => []);
  if (topics.length) {
    const written = new Set(posts.map((p) => p.slug));
    const missing = topics.filter((t) => !written.has(t.slug));
    if (missing.length) {
      console.log(`\n${missing.length} of ${topics.length} roadmap topics not written yet:`);
      for (const m of missing.slice(0, 12)) console.log(`  - ${m.slug}`);
      if (missing.length > 12) console.log(`  ...and ${missing.length - 12} more`);
    }
  }

  console.log(`\nGuides loaded: ${posts.length} (${posts.reduce((n, p) => n + countWords(p), 0)} total words)`);
  if (warnings.length) {
    console.log(`\nWarnings (${warnings.length}):`);
    for (const w of warnings.slice(0, 40)) console.log(`  ! ${w}`);
  }
  if (errors.length) {
    console.error(`\nValidation errors (${errors.length}):`);
    for (const e of errors.slice(0, 80)) console.error(`  x ${e}`);
    process.exitCode = 1;
    return;
  }
  console.log("\nAll guides valid.");

  if (!CHECK_ONLY) {
    await fs.writeFile(OUTPUT, JSON.stringify(posts, null, 2), "utf-8");
    console.log(`Wrote ${path.relative(ROOT, OUTPUT)} (${posts.length} guides).`);
  }
}

await main();
