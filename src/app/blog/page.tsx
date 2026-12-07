import type { Metadata } from "next";
import Link from "next/link";
import { getUpdates } from "@/lib/store";
import { BlogExplorer } from "@/components/BlogExplorer";
import { AdSlot } from "@/components/AdSlot";
import { NewsletterBox } from "@/components/NewsletterBox";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Tool Guides, Engineering Knowledge Base & Cost Guides",
  description:
    "Practical long-form guides on AI coding agents (Antigravity, OpenCode, Claude Code, Cursor), AI video and image tools (Flow, Veo, Midjourney, Sora), prompting, RAG, agents, MCP, AI automation, creative production, and ways to earn with AI skills.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getUpdates();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#14532d]">
            Technical Knowledge Base, Architecture Guides &amp; Digests
          </span>
          <h1 className="font-editorial mt-1 text-3xl font-bold text-[#181715]">
            StackCost Engineering Blog &amp; Technical Guides
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4a463f]">
            Deep, reference-backed guides covering AI coding agents and IDEs, AI video, image and
            audio production, prompting and agent design, automation, creative workflows, and
            practical ways to earn with AI skills&mdash;complete with architecture diagrams,
            flowcharts, code, and official references.
          </p>
        </div>
        <Link
          href="/feed.xml"
          className="text-xs font-semibold text-[#14532d] hover:underline"
        >
          RSS Feed (/feed.xml)
        </Link>
      </div>

      <AdSlot variant="leaderboard" />

      <div className="mt-6">
        <BlogExplorer posts={posts} />
      </div>

      <div className="mt-10">
        <NewsletterBox source="blog-index" />
      </div>
    </div>
  );
}
