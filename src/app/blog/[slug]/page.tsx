import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  Code2,
  ExternalLink,
  Info,
} from "lucide-react";
import { getUpdateBySlug, getUpdates } from "@/lib/store";
import { sanitizeHttpUrl, SITE_CONFIG } from "@/lib/site-config";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterBox } from "@/components/NewsletterBox";
import { ArticleDiagram } from "@/components/ArticleDiagram";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getUpdateBySlug(slug);
  if (!post) return { title: "Article Not Found" };

  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      images: post.coverImage
        ? [{ url: post.coverImage, alt: post.coverAlt || post.title }]
        : undefined,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getUpdateBySlug(slug),
    getUpdates(),
  ]);
  if (!post) notFound();

  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const aMatch = a.category === post.category ? 1 : 0;
      const bMatch = b.category === post.category ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    image: post.coverImage
      ? `${SITE_CONFIG.url}${post.coverImage}`
      : `${SITE_CONFIG.url}${SITE_CONFIG.defaultOgImage}`,
    author: {
      "@type": "Organization",
      name: post.author || SITE_CONFIG.name,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
    mainEntityOfPage: `${SITE_CONFIG.url}/blog/${post.slug}`,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_CONFIG.url },
      { "@type": "ListItem", position: 2, name: "Blog & Guides", item: `${SITE_CONFIG.url}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${SITE_CONFIG.url}/blog/${post.slug}` },
    ],
  };

  const schemas: Record<string, unknown>[] = [articleSchema, breadcrumbSchema];

  if (post.faqs && post.faqs.length > 0) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <JsonLd data={schemas} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#5c574d]">
        <Link href="/blog" className="inline-flex items-center gap-1 hover:text-[#14532d]">
          <ArrowLeft className="h-3.5 w-3.5" /> Blog &amp; Guides
        </Link>
        <span>/</span>
        <span className="truncate text-[#181715]">{post.category}</span>
      </nav>

      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-[#e6f2ea] px-2.5 py-0.5 font-semibold text-[#14532d]">
            {post.category}
          </span>
          {post.automated ? (
            <span className="rounded-md bg-[#fef3c7] px-2.5 py-0.5 font-semibold text-[#92400e]">
              Automated Data Digest
            </span>
          ) : (
            <span className="rounded-md bg-[#efe9dc] px-2.5 py-0.5 font-semibold text-[#37352f]">
              Engineering Reference Guide
            </span>
          )}
          <span className="text-[#6b665c]">
            Published {post.publishedAt.slice(0, 10)} · {post.readingTimeMin} min read ·{" "}
            {post.author || "StackCost Research Team"}
          </span>
        </div>
        <h1 className="font-editorial mt-3 text-3xl font-bold tracking-tight text-[#181715] sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4a463f]">{post.excerpt}</p>
      </header>

      {/* Architecture Diagram / Cover Visual */}
      {post.coverImage && (
        <figure className="mt-6 overflow-hidden rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.coverImage}
            alt={post.coverAlt || post.title}
            width={1200}
            height={520}
            className="h-auto w-full object-cover"
          />
          {post.coverAlt && (
            <figcaption className="border-t border-[#ece4d5] bg-[#faf6ee] px-4 py-2 text-xs text-[#5c574d]">
              {post.coverAlt}
            </figcaption>
          )}
        </figure>
      )}

      {/* Executive Summary / Key Takeaways (GEO Citation Block) */}
      <div className="mt-6 rounded-2xl border border-[#cfe0d5] bg-[#eef6f0] p-5 sm:p-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#14532d]">
          Key Takeaways &amp; Verified Architecture Points
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-[#181715]">
          {post.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Table of Contents */}
      {post.sections && post.sections.length > 1 && (
        <aside className="mt-6 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-5 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#5c574d]">
            In This Guide
          </div>
          <ol className="mt-2.5 space-y-1.5 text-sm">
            {post.sections.map((sec, idx) => (
              <li key={sec.id}>
                <a
                  href={`#${sec.id}`}
                  className="font-medium text-[#14532d] hover:underline"
                >
                  {idx + 1}. {sec.heading}
                </a>
              </li>
            ))}
            {post.faqs && post.faqs.length > 0 && (
              <li>
                <a href="#faq" className="font-medium text-[#14532d] hover:underline">
                  {post.sections.length + 1}. Frequently Asked Questions
                </a>
              </li>
            )}
            {post.references && post.references.length > 0 && (
              <li>
                <a href="#references" className="font-medium text-[#14532d] hover:underline">
                  {(post.sections?.length || 0) + (post.faqs?.length ? 2 : 1)}. Official References
                </a>
              </li>
            )}
          </ol>
        </aside>
      )}

      <AdSlot variant="in-content" />

      {/* Intro Paragraphs */}
      <div className="mt-6 space-y-4 text-base leading-relaxed text-[#2f2d28]">
        {post.bodyParagraphs.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {/* Rich Structured Sections */}
      {post.sections && post.sections.length > 0 && (
        <div className="mt-8 space-y-10">
          {post.sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-4">
              <h2 className="font-editorial border-b border-[#e2d9c8] pb-2 text-2xl font-bold text-[#181715]">
                {sec.heading}
              </h2>

              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-base leading-relaxed text-[#2f2d28]">
                  {p}
                </p>
              ))}

              {sec.figure && (
                <figure className="overflow-hidden rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sec.figure.src}
                    alt={sec.figure.alt}
                    width={1200}
                    height={520}
                    className="h-auto w-full object-cover"
                  />
                  {sec.figure.caption && (
                    <figcaption className="border-t border-[#ece4d5] bg-[#faf6ee] px-4 py-2 text-xs text-[#5c574d]">
                      {sec.figure.caption}
                    </figcaption>
                  )}
                </figure>
              )}

              {sec.diagram && <ArticleDiagram diagram={sec.diagram} />}

              {sec.code && (
                <div className="overflow-hidden rounded-2xl border border-[#cfc6b4] bg-[#181715] text-[#f7f3eb] shadow-sm">
                  <div className="flex items-center justify-between border-b border-[#2e2b26] bg-[#22201c] px-4 py-2 text-xs text-[#cbbda6]">
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <Code2 className="h-3.5 w-3.5 text-[#86efac]" />
                      {sec.code.filename || sec.code.language}
                    </span>
                    <span className="uppercase tracking-wider text-[10px] text-[#a89e8c]">
                      {sec.code.language}
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
                    <code>{sec.code.snippet}</code>
                  </pre>
                </div>
              )}

              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-2 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-5 text-sm text-[#37352f]">
                  {sec.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14532d]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {sec.table && (
                <div className="overflow-x-auto rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] shadow-sm">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#e2d9c8] bg-[#f1ebe0] text-xs uppercase tracking-wider text-[#5c574d]">
                      <tr>
                        {sec.table.headers.map((header) => (
                          <th key={header} className="px-4 py-3 font-semibold">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece4d5]">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#faf6ee]">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-3 ${
                                cIdx === 0
                                  ? "font-semibold text-[#181715]"
                                  : "text-[#37352f]"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.callout && (
                <div className="flex items-start gap-3 rounded-2xl border border-[#e5d2a8] bg-[#fef9ec] p-4 text-sm text-[#78350f]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#b45309]" />
                  <span>{sec.callout}</span>
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {/* Visible FAQ Section */}
      {post.faqs && post.faqs.length > 0 && (
        <section
          id="faq"
          className="mt-10 scroll-mt-24 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-6 shadow-sm"
        >
          <h2 className="font-editorial text-xl font-bold text-[#181715]">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 divide-y divide-[#ece4d5]">
            {post.faqs.map((faq) => (
              <div key={faq.question} className="py-3.5 first:pt-0 last:pb-0">
                <h3 className="text-sm font-bold text-[#181715]">{faq.question}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4a463f]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Official References & Primary Sources */}
      {post.references && post.references.length > 0 && (
        <section
          id="references"
          className="mt-8 scroll-mt-24 rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] p-6"
        >
          <h2 className="font-editorial flex items-center gap-2 text-base font-bold text-[#181715]">
            <BookMarked className="h-4 w-4 text-[#14532d]" />
            References &amp; Official Documentation
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {post.references.map((ref) => {
              const safeUrl = sanitizeHttpUrl(ref.url);
              if (!safeUrl) return null;
              return (
                <li key={ref.url} className="flex items-center justify-between gap-3 rounded-xl border border-[#e2d9c8] bg-[#fffdf8] px-3.5 py-2.5">
                  <div>
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#14532d] hover:underline"
                    >
                      {ref.title}
                    </a>
                    <span className="ml-2 text-[#6b665c]">— {ref.publisher}</span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6b665c]" />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Related Live Tools */}
      {post.relatedLinks.length > 0 && (
        <div className="mt-8 rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-5 shadow-sm">
          <h2 className="text-sm font-bold text-[#181715]">Explore Live Tools &amp; Data</h2>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {post.relatedLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl border border-[#d6ccb9] bg-[#faf6ee] px-3.5 py-2 text-xs font-semibold text-[#14532d] hover:border-[#14532d]"
              >
                {link.label} →
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Further Reading */}
      {relatedPosts.length > 0 && (
        <section className="mt-10">
          <h2 className="font-editorial text-lg font-bold text-[#181715]">
            More Engineering &amp; Cost Guides
          </h2>
          <div className="mt-3 grid gap-4 md:grid-cols-3">
            {relatedPosts.map((rp) => (
              <Link
                key={rp.id}
                href={`/blog/${rp.slug}`}
                className="rounded-2xl border border-[#e2d9c8] bg-[#fffdf8] p-4 shadow-sm transition hover:border-[#14532d]"
              >
                <span className="text-[11px] font-semibold text-[#14532d]">{rp.category}</span>
                <h3 className="mt-1.5 text-sm font-bold text-[#181715] line-clamp-2">
                  {rp.title}
                </h3>
                <span className="mt-2 inline-block text-xs text-[#6b665c]">
                  {rp.readingTimeMin} min read →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-10">
        <NewsletterBox source={`blog-${post.slug}`} compact />
      </div>
    </article>
  );
}
