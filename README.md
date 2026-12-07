# StackCost — Live AI, Cloud GPU, Domain & SaaS Cost Intelligence

Production Next.js (App Router + TypeScript + Tailwind CSS) platform tracking live AI model API pricing, cloud GPU hourly/spot rates, true multi-year domain renewal costs, SaaS stacks, interactive ROI calculators, and SEO/LLM-search-optimized cost guides.

## Key Production Features
- **Live Upstream Price Sync:** Automated OpenRouter API sync (`src/lib/openrouter-core.mjs`) updates `data/catalog.json` atomically and auto-publishes structured changelog posts to `/blog`.
- **SEO & LLM Search (GEO) Endpoints:** Dynamic `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/feed.xml` (RSS 2.0), `/opengraph-image`, `/twitter-image`, and XSS-escaped JSON-LD (`WebSite`, `Dataset`, `SoftwareApplication`, `TechArticle`, `BreadcrumbList`, `FAQPage`).
- **Monetization Ready:** CLS-safe `AdSlot` components, `/ads.txt` dynamic publisher record, GDPR/privacy cookie consent banner (`ConsentBanner`), FTC/AdSense compliance pages (`/about`, `/contact`, `/privacy-policy`, `/terms`, `/affiliate-disclosure`), and rate-limited newsletter capture (`/api/newsletter`).
- **Security Hardening:** Nonce-based strict Content Security Policy (`src/middleware.ts`), security response headers (`next.config.ts`), timing-safe `CRON_SECRET` enforcement on `/api/cron/sync`, same-origin CSRF checks, and SSRF protection on optional newsletter webhooks.

## Environment Variables
Copy `.env.example` to `.env` and configure before deploying:

```bash
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_ADSENSE_ID=ca-pub-xxxxxxxxxxxxxxxx
CRON_SECRET=generate-a-long-random-secret
STACKCOST_DATA_DIR=
NEWSLETTER_WEBHOOK_URL=
```

## Scripts
```bash
npm run dev         # Start development server
npm run typecheck   # Run TypeScript compiler check
npm run lint        # Run ESLint across src, scripts, and tests
npm test            # Run unit & data integrity test suite
npm run sync        # Run live OpenRouter catalog sync from CLI
npm run guides:build # Generate guide cover/concept-map SVGs and bundle data/guides/*.json
npm run guides:merge # Validate + bundle guide JSON only
npm run build       # Create optimized production build
npm run start       # Start production server
```

## Long-Form Guide Pipeline
The blog's AI tool guides are authored as one JSON file per article in `data/guides/` and bundled into `data/guides.json` (merged with `data/updates.json` at request time by `src/lib/store.ts`).

- `docs/GUIDE_AUTHORING.md` — schema, quality bar and authoring contract.
- `data/guide-topics.json` — the 100-topic roadmap used for planning and cover theming.
- `scripts/merge-guides.mjs` — validates guides (word count, sections, diagrams, FAQs, references) and writes the bundle.
- `scripts/make-covers.mjs` — generates on-brand SVG covers and concept maps in `public/images/blog/`.

Articles support rich structured sections: paragraphs, bullets, code, tables, callouts, inline SVG flowcharts (`diagram`) and figures (`figure`), rendered by `src/app/blog/[slug]/page.tsx` and `src/components/ArticleDiagram.tsx`.

## Production Deployment

### Option 1: Docker / VPS / Railway / Render
```bash
docker build -t stackcost .
docker run -d -p 3000:3000 --env-file .env -v $(pwd)/data:/app/data stackcost
```
Mount `/app/data` (or set `STACKCOST_DATA_DIR`) so live cron sync updates and newsletter signups persist across container restarts.

### Option 2: Vercel
1. Set `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET`, and optional `NEXT_PUBLIC_ADSENSE_ID` / `NEWSLETTER_WEBHOOK_URL` in Project Environment Variables.
2. `vercel.json` automatically schedules `GET /api/cron/sync` daily at `06:00 UTC`.
3. Note: Vercel's runtime filesystem is read-only; `executeCatalogSync` safely falls back without crashing, and setting `NEWSLETTER_WEBHOOK_URL` forwards newsletter signups to your ESP/webhook.

## Health & Monitoring
- **Health check:** `GET /api/health` returns JSON catalog counts and last sync timestamp (`200 OK` or `503`).
- **Security contact:** `/.well-known/security.txt`

---

<p align="center">
  <span style="font-family: 'Segoe Script', 'Brush Script MT', cursive; font-size: 22px; color: #14532d;">Sachin Bhardwaj</span><br />
  <em>built with care · <a href="https://github.com/mrtopr">mrtopr</a></em>
</p>
