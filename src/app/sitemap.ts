import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  getCatalog,
  getPopularComparisonPairs,
  getUpdates,
  safeDate,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_CONFIG.url;
  const [catalog, updates, pairs] = await Promise.all([
    getCatalog(),
    getUpdates(),
    getPopularComparisonPairs(),
  ]);

  const staticRoutes = [
    "",
    "/ai-models",
    "/cloud-gpu",
    "/domains-hosting",
    "/saas-tools",
    "/calculators",
    "/blog",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/affiliate-disclosure",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: safeDate(catalog.lastSyncedAt),
    changeFrequency: (route === "" || route === "/ai-models" || route === "/cloud-gpu"
      ? "daily"
      : "weekly") as "daily" | "weekly",
    priority: route === "" ? 1.0 : 0.85,
  }));

  const modelRoutes = catalog.aiModels.map((m) => ({
    url: `${base}/ai-models/${m.slug}`,
    lastModified: safeDate(m.lastUpdated),
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  const compareRoutes = pairs.map((p) => ({
    url: `${base}/compare/${p.slug}`,
    lastModified: safeDate(catalog.lastSyncedAt),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const saasRoutes = catalog.saasTools.map((s) => ({
    url: `${base}/saas-tools/${s.slug}`,
    lastModified: safeDate(s.lastUpdated),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const updateRoutes = updates.map((u) => ({
    url: `${base}/blog/${u.slug}`,
    lastModified: safeDate(u.updatedAt || u.publishedAt),
    changeFrequency: "weekly" as const,
    priority: 0.78,
  }));

  return [
    ...staticRoutes,
    ...modelRoutes,
    ...compareRoutes,
    ...saasRoutes,
    ...updateRoutes,
  ];
}
