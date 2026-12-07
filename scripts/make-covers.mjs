#!/usr/bin/env node
/**
 * Generate on-brand SVG cover art and concept maps for every guide in data/guides/*.json.
 * Output goes to public/images/blog/guide-<slug>.svg and guide-<slug>-map.svg.
 */
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const GUIDES_DIR = path.join(ROOT, "data", "guides");
const OUT_DIR = path.join(ROOT, "public", "images", "blog");

const PALETTES = {
  "AI Coding & Developer Tools": { ink: "#14532d", tint: "#e6f2ea", mid: "#15803d" },
  "AI Video, Image & Audio": { ink: "#7c2d12", tint: "#fdeee6", mid: "#c2410c" },
  "AI Assistants & Productivity": { ink: "#1e3a8a", tint: "#e8eefb", mid: "#1d4ed8" },
  "Prompting, Automation & Agents": { ink: "#581c87", tint: "#f1e9f8", mid: "#7e22ce" },
  "AI Income & Career": { ink: "#92400e", tint: "#fdf3e2", mid: "#b45309" },
  "AI Creative Production": { ink: "#831843", tint: "#fbe9f1", mid: "#be185d" },
};
const FALLBACK = { ink: "#14532d", tint: "#e6f2ea", mid: "#15803d" };

const GROUP_BY_SLUG = new Map();
try {
  const topics = JSON.parse(await fs.readFile(path.join(ROOT, "data", "guide-topics.json"), "utf-8"));
  for (const t of topics) GROUP_BY_SLUG.set(t.slug, t.group);
} catch {
  /* topics file is optional */
}

function esc(s = "") {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrap(text, maxChars, maxLines = 3) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].slice(0, maxChars - 1)}…`;
    return kept;
  }
  return lines;
}

function coverSvg(post, palette) {
  const titleLines = wrap(post.title, 30, 3);
  const titleSize = titleLines.length >= 3 ? 42 : 48;
  const groupLabel = GROUP_BY_SLUG.get(post.slug) || post.category || "AI TOOL GUIDE";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 520" fill="none">
  <rect width="1200" height="520" fill="#f7f3eb"/>
  <g stroke="#e5dccb" stroke-width="1">
    ${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${65 + i * 65}h1200"/>`).join("\n    ")}
    ${Array.from({ length: 11 }, (_, i) => `<path d="M${100 + i * 100} 0v520"/>`).join("\n    ")}
  </g>
  <rect x="48" y="36" width="${Math.min(120 + groupLabel.length * 7, 430)}" height="34" rx="17" fill="${palette.tint}" stroke="${palette.ink}" stroke-opacity="0.25"/>
  <text x="${48 + Math.min(120 + groupLabel.length * 7, 430) / 2}" y="58" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="700" fill="${palette.ink}">${esc(groupLabel.toUpperCase())}</text>

  ${titleLines
    .map(
      (line, i) =>
        `<text x="48" y="${128 + i * (titleSize + 8)}" font-family="Georgia, serif" font-size="${titleSize}" font-weight="700" fill="#181715">${esc(line)}</text>`
    )
    .join("\n  ")}
  <text x="48" y="${150 + titleLines.length * (titleSize + 8)}" font-family="ui-sans-serif, system-ui, sans-serif" font-size="16" fill="#5c574d">StackCost practical guide · workflows, prompts, diagrams &amp; references</text>

  <!-- abstract agent flow -->
  <g>
    <rect x="790" y="120" width="330" height="280" rx="20" fill="#fffdf8" stroke="#cfc6b4"/>
    <rect x="790" y="120" width="330" height="42" rx="20" fill="${palette.ink}"/>
    <rect x="790" y="142" width="330" height="20" fill="${palette.ink}"/>
    <text x="955" y="147" text-anchor="middle" font-family="ui-monospace, monospace" font-size="12" font-weight="700" fill="#fffdf8">agent-loop.sh</text>

    <rect x="818" y="184" width="274" height="52" rx="10" fill="${palette.tint}" stroke="${palette.ink}"/>
    <text x="955" y="206" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="700" fill="${palette.ink}">1 · Understand the goal</text>
    <text x="955" y="224" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="#5c574d">read context · ask questions</text>

    <line x1="955" y1="236" x2="955" y2="252" stroke="${palette.mid}" stroke-width="2"/>
    <polygon points="955,258 949,248 961,248" fill="${palette.mid}"/>

    <rect x="818" y="258" width="274" height="52" rx="10" fill="#fffdf8" stroke="${palette.mid}"/>
    <text x="955" y="280" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="700" fill="#181715">2 · Plan and use tools</text>
    <text x="955" y="298" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="#5c574d">search · write · run · verify</text>

    <line x1="955" y1="310" x2="955" y2="326" stroke="${palette.mid}" stroke-width="2"/>
    <polygon points="955,332 949,322 961,322" fill="${palette.mid}"/>

    <rect x="818" y="332" width="274" height="52" rx="10" fill="${palette.tint}" stroke="${palette.ink}"/>
    <text x="955" y="354" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="700" fill="${palette.ink}">3 · Ship and check</text>
    <text x="955" y="372" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="#5c574d">test · review · publish</text>
  </g>

  <text x="48" y="492" font-family="ui-monospace, monospace" font-size="12" fill="#5c574d">stackcost.io · AI tool guides · ${esc(post.category || "AI")}</text>
</svg>`;
}

function mapSvg(post, palette) {
  const headings = (post.sections || []).slice(0, 8).map((s) => s.heading);
  const left = headings.filter((_, i) => i % 2 === 0).slice(0, 4);
  const right = headings.filter((_, i) => i % 2 === 1).slice(0, 4);
  const rows = Math.max(left.length, right.length, 1);
  const top = 54;
  const bottom = 520;
  const step = rows > 1 ? (bottom - top) / (rows - 1) : 0;

  const box = (heading, x, y) => {
    const lines = wrap(heading, 25, 2);
    return `<g>
      <rect x="${x}" y="${y - 28}" width="250" height="56" rx="12" fill="#fffdf8" stroke="#cfc6b4"/>
      ${lines
        .map(
          (line, i) =>
            `<text x="${x + 125}" y="${y - 6 + i * 16}" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11.5" font-weight="600" fill="#37352f">${esc(line)}</text>`
        )
        .join("")}
    </g>`;
  };

  const connectors = [];
  const leftBoxes = left.map((h, i) => box(h, 30, top + i * step)).join("\n");
  const rightBoxes = right.map((h, i) => box(h, 620, top + i * step)).join("\n");
  left.forEach((_, i) => {
    const y = top + i * step;
    connectors.push(`<path d="M 300 280 C 250 280, 230 ${y}, 285 ${y}" fill="none" stroke="${palette.mid}" stroke-width="1.8" stroke-dasharray="4 4"/>`);
  });
  right.forEach((_, i) => {
    const y = top + i * step;
    connectors.push(`<path d="M 600 280 C 650 280, 670 ${y}, 615 ${y}" fill="none" stroke="${palette.mid}" stroke-width="1.8" stroke-dasharray="4 4"/>`);
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 560" fill="none">
  <rect width="900" height="560" fill="#faf6ee"/>
  <rect x="24" y="18" width="150" height="28" rx="14" fill="${palette.tint}" stroke="${palette.ink}" stroke-opacity="0.25"/>
  <text x="99" y="37" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="11" font-weight="700" fill="${palette.ink}">CONCEPT MAP</text>
  <text x="876" y="37" text-anchor="end" font-family="ui-monospace, monospace" font-size="10" fill="#6b665c">${esc(post.slug)}</text>

  ${connectors.join("\n")}
  ${leftBoxes}
  ${rightBoxes}

  <rect x="300" y="208" width="300" height="144" rx="18" fill="${palette.ink}"/>
  ${wrap(post.title, 28, 3)
    .map(
      (line, i, arr) =>
        `<text x="450" y="${268 + i * 22 - (arr.length - 1) * 11}" text-anchor="middle" font-family="Georgia, serif" font-size="17" font-weight="700" fill="#fffdf8">${esc(line)}</text>`
    )
    .join("\n  ")}
  <text x="450" y="330" text-anchor="middle" font-family="ui-monospace, monospace" font-size="10" fill="${palette.tint}">${esc(post.category || "AI guide")}</text>
</svg>`;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  let files = [];
  try {
    files = (await fs.readdir(GUIDES_DIR)).filter((f) => f.endsWith(".json"));
  } catch {
    console.log("No guides found.");
    return;
  }
  let count = 0;
  for (const file of files) {
    const parsed = JSON.parse(await fs.readFile(path.join(GUIDES_DIR, file), "utf-8"));
    for (const post of Array.isArray(parsed) ? parsed : [parsed]) {
      if (!post?.slug) continue;
      const group = GROUP_BY_SLUG.get(post.slug);
      const palette = PALETTES[group] || FALLBACK;
      await fs.writeFile(path.join(OUT_DIR, `guide-${post.slug}.svg`), coverSvg(post, palette), "utf-8");
      await fs.writeFile(path.join(OUT_DIR, `guide-${post.slug}-map.svg`), mapSvg(post, palette), "utf-8");
      count += 1;
    }
  }
  console.log(`Generated ${count * 2} SVG assets for ${count} guides in public/images/blog/.`);
}

await main();
