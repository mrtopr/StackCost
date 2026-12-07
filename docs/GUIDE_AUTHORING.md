# Guide Authoring Contract

Long-form guides live as one JSON file per article in `data/guides/<slug>.json`.
`scripts/merge-guides.mjs` validates them and bundles them into `data/guides.json`,
which the site merges with `data/updates.json` and serves at `/blog/<slug>`.

## Non-negotiable rules

1. **Valid JSON only** — no markdown fences, no comments, no trailing commas.
2. **One UpdatePost object per file**, saved as `data/guides/<slug>.json`.
3. Use the exact `slug` assigned to you (see your batch list). Never invent a different slug.
4. `coverImage` is always `/images/blog/guide-<slug>.svg` (the generator creates it).
5. `category` is `"AI & Agents"` for tool/creative/automation topics, `"Tech Guide"` for
   productivity, career and business topics.
6. `automated` is `false`. `author` is `"StackCost Research Team"`.
7. Every article must contain **at least one `diagram`** (flowchart) in a section.
8. Target **1,400–2,000 words** of prose (hard minimum enforced: 1,000).
9. References must be real, official pages (docs, product site, help center). Use the
   official domain for the tool. No invented deep links.
10. No copied marketing copy. Write original, practical, opinionated guidance.
11. Every guide must have **at least 5 sections**, **3 FAQs**, **3 references**,
    **3 highlights**, and **2 intro paragraphs**.

## UpdatePost schema

```jsonc
{
  "id": "guide-<slug>",
  "slug": "<slug>",
  "title": "How to Use <Tool>: <Specific Angle>",
  "excerpt": "150-220 chars, concrete promise of what the reader gets.",
  "category": "AI & Agents",
  "automated": false,
  "author": "StackCost Research Team",
  "publishedAt": "2026-10-14T09:00:00.000Z",
  "updatedAt": "2026-10-14T09:00:00.000Z",
  "readingTimeMin": 11,
  "coverImage": "/images/blog/guide-<slug>.svg",
  "coverAlt": "Short description of the cover artwork",
  "keywords": ["4-6 search phrases"],
  "highlights": ["4-5 specific takeaways, each a full sentence with a concrete fact or number"],
  "bodyParagraphs": ["2-3 intro paragraphs"],
  "sections": [
    {
      "id": "kebab-case-id",
      "heading": "Section heading",
      "paragraphs": ["2-4 substantial paragraphs"],
      "bullets": ["optional list items"],
      "code": { "language": "bash", "filename": "optional filename", "snippet": "optional code" },
      "table": { "headers": ["A", "B"], "rows": [["1", "2"]] },
      "diagram": {
        "title": "Optional diagram title",
        "caption": "Optional caption",
        "nodes": [
          { "id": "n1", "label": "Step one", "detail": "Optional sub-label", "kind": "start" },
          { "id": "n2", "label": "Step two", "kind": "step" },
          { "id": "n3", "label": "Done", "kind": "end" }
        ],
        "edges": [
          { "from": "n1", "to": "n2", "label": "optional edge label" },
          { "from": "n2", "to": "n3" }
        ]
      },
      "figure": { "src": "/images/blog/...", "alt": "...", "caption": "..." },
      "callout": "Optional highlighted tip"
    }
  ],
  "faqs": [{ "question": "...", "answer": "..." }],
  "references": [{ "title": "...", "url": "https://...", "publisher": "..." }],
  "relatedLinks": [{ "label": "...", "href": "/blog" }]
}
```

`kind` is one of `"start" | "step" | "decision" | "end"`. Diagram edges may be
omitted to connect nodes in order.

## Content blueprint

- **Intro** (`bodyParagraphs`): what the tool is, who it is for, what changed recently.
- **Section 1**: what it actually does / mental model / architecture.
- **Section 2**: setup or account prerequisites (with code where relevant).
- **Section 3**: core workflow, step by step.
- **Section 4**: prompting or configuration tactics specific to this tool.
- **Section 5**: a real project walkthrough with concrete inputs and outputs.
- **Section 6**: pricing/limits or hardware requirements, and who should not use it.
- **Section 7**: mistakes, safety, privacy, or quality checks.
- **Section 8**: a comparison table against 2–3 alternatives and when to pick each.
- **Diagram** goes in the workflow or decision section.
- **FAQs**: 3–5 questions a beginner would actually search.

## Voice

Direct, technical-but-approachable, specific. Prefer concrete numbers, commands,
file names, and decision rules over adjectives. Never say "in today's fast-paced world".
Mention StackCost only in `relatedLinks` if relevant (e.g. `/ai-models`,
`/calculators`, `/cloud-gpu`, `/saas-tools`) plus `/blog`.

## Before finishing

Run from the repository root:

```bash
node scripts/merge-guides.mjs --check
```

Fix every error attributed to your files. Warnings about word count mean expand the article.
