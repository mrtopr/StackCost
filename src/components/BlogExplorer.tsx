"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  Bot,
  Cloud,
  Code2,
  Database,
  Search,
  Server,
  Shield,
  Tag,
} from "lucide-react";
import type { PostCategory, UpdatePost } from "@/lib/types";

interface BlogExplorerProps {
  posts: UpdatePost[];
}

function CategoryIcon({ category }: { category: PostCategory }) {
  switch (category) {
    case "AI & Agents":
    case "Model Release":
      return <Bot className="h-3.5 w-3.5" />;
    case "Databases & RAG":
      return <Database className="h-3.5 w-3.5" />;
    case "Cloud & DevOps":
      return <Cloud className="h-3.5 w-3.5" />;
    case "GPU & Cloud":
      return <Server className="h-3.5 w-3.5" />;
    case "Security & Auth":
      return <Shield className="h-3.5 w-3.5" />;
    case "Web & Systems":
      return <Code2 className="h-3.5 w-3.5" />;
    case "Price Drop":
      return <Tag className="h-3.5 w-3.5" />;
    default:
      return <Activity className="h-3.5 w-3.5" />;
  }
}

export function BlogExplorer({ posts }: BlogExplorerProps) {
  const [category, setCategory] = useState("ALL");
  const [query, setQuery] = useState("");

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return counts;
  }, [posts]);

  const categories = useMemo(
    () => ["ALL", ...Array.from(categoryCounts.keys())],
    [categoryCounts]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== "ALL" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.highlights.some((h) => h.toLowerCase().includes(q)) ||
        (p.keywords || []).some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [posts, category, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-4 shadow-sm">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a7367]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AI guides (Antigravity, OpenCode, Google Flow, Veo, Midjourney, Claude, RAG, MCP, agents, automation, freelancing)..."
            className="w-full rounded-xl border border-[#d6ccb9] bg-[#faf6ee] py-2 pl-9 pr-4 text-sm text-[#181715] placeholder-[#8b8478] focus:border-[#14532d] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? "border-[#14532d] bg-[#14532d] text-[#fffdf8]"
                  : "border-[#d6ccb9] bg-[#faf6ee] text-[#4a463f] hover:border-[#14532d]"
              }`}
            >
              {cat !== "ALL" && <CategoryIcon category={cat as PostCategory} />}
              <span>
                {cat === "ALL"
                  ? `All Guides (${posts.length})`
                  : `${cat} (${categoryCounts.get(cat) || 0})`}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {filtered.map((post) => (
          <article
            key={post.id}
            className="overflow-hidden rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm transition hover:border-[#14532d]"
          >
            <div className="grid md:grid-cols-12">
              {post.coverImage && (
                <Link
                  href={`/blog/${post.slug}`}
                  className="block border-b border-[#ece4d5] bg-[#faf6ee] md:col-span-4 md:border-b-0 md:border-r"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage}
                    alt={post.coverAlt || post.title}
                    width={600}
                    height={360}
                    className="h-44 w-full object-cover md:h-full"
                  />
                </Link>
              )}

              <div className={`p-6 ${post.coverImage ? "md:col-span-8" : "md:col-span-12"}`}>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#e6f2ea] px-2.5 py-0.5 font-semibold text-[#14532d]">
                    <CategoryIcon category={post.category} />
                    {post.category}
                  </span>
                  {post.automated ? (
                    <span className="rounded-md bg-[#fef3c7] px-2.5 py-0.5 font-semibold text-[#92400e]">
                      Auto-Synced Digest
                    </span>
                  ) : (
                    <span className="rounded-md bg-[#f1ebe0] px-2.5 py-0.5 font-semibold text-[#4a463f]">
                      Technical Reference
                    </span>
                  )}
                  <span className="text-[#6b665c]">
                    {post.publishedAt.slice(0, 10)} · {post.readingTimeMin} min read
                  </span>
                </div>

                <h2 className="font-editorial mt-3 text-xl font-bold text-[#181715] sm:text-2xl">
                  <Link href={`/blog/${post.slug}`} className="hover:text-[#14532d]">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4a463f]">{post.excerpt}</p>

                {post.highlights.length > 0 && (
                  <ul className="mt-4 space-y-1 rounded-xl border border-[#ece4d5] bg-[#faf6ee] p-3.5 text-xs text-[#37352f]">
                    {post.highlights.slice(0, 2).map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14532d]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-[#6b665c]">
                    By {post.author || "StackCost Research Team"}
                    {post.references?.length ? ` · ${post.references.length} official refs` : ""}
                  </span>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532d] hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Read full guide →
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-8 text-center text-sm text-[#6b665c]">
            No articles matched your search.
          </div>
        )}
      </div>
    </div>
  );
}
