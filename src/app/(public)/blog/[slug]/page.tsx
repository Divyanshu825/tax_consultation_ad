import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { ArticleInteractiveBar } from "@/components/blog/ArticleInteractiveBar";
import { ArticleToc } from "@/components/blog/ArticleToc";
import { BilingualArticleBody } from "@/components/blog/BilingualArticleBody";
import { ReadingProgressBar } from "@/components/blog/ReadingProgressBar";
import { getSiteUrl } from "@/config/env";
import { formatDate, processArticleHtmlForToc } from "@/lib/utils/format";
import {
  getAllPublishedBlogs,
  getPublishedBlogBySlug,
} from "@/services/blog.service";

interface BlogDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getPublishedBlogBySlug(slug);
  if (!blog) {
    return { title: "Article Not Found" };
  }

  const siteUrl = getSiteUrl();
  const canonical = blog.seo.canonicalUrl || `${siteUrl}/blog/${blog.slug}`;

  return {
    title: blog.seo.seoTitle || blog.title,
    description: blog.seo.metaDescription || blog.excerpt,
    alternates: { canonical },
    robots: blog.seo.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: blog.seo.seoTitle || blog.title,
      description: blog.seo.metaDescription || blog.excerpt,
      type: "article",
      url: canonical,
      publishedTime: blog.publishedAt || blog.createdAt,
      modifiedTime: blog.updatedAt,
      images:
        blog.seo.ogImage || blog.coverImage
          ? [{ url: blog.seo.ogImage || blog.coverImage }]
          : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: blog.seo.seoTitle || blog.title,
      description: blog.seo.metaDescription || blog.excerpt,
      images:
        blog.seo.ogImage || blog.coverImage
          ? [blog.seo.ogImage || blog.coverImage]
          : undefined,
    },
  };
}

async function BlogDetailContent({ params }: BlogDetailProps) {
  const { slug } = await params;
  const [blog, allBlogs] = await Promise.all([
    getPublishedBlogBySlug(slug),
    getAllPublishedBlogs(),
  ]);

  if (!blog) {
    notFound();
  }

  const { html: htmlEn, headings } = processArticleHtmlForToc(blog.content);
  const htmlHi = blog.contentHi
    ? processArticleHtmlForToc(blog.contentHi).html
    : undefined;

  const currentIdx = allBlogs.findIndex((b) => b.id === blog.id);
  const prevBlog = currentIdx > 0 ? allBlogs[currentIdx - 1] : null;
  const nextBlog =
    currentIdx >= 0 && currentIdx < allBlogs.length - 1
      ? allBlogs[currentIdx + 1]
      : null;

  const relatedBlogs = allBlogs
    .filter(
      (b) =>
        b.id !== blog.id &&
        (b.categorySlug === blog.categorySlug ||
          b.tags.some((t) => blog.tags.includes(t)))
    )
    .slice(0, 3);

  const siteUrl = getSiteUrl();
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": blog.seo.schemaType || "Article",
    headline: blog.title,
    description: blog.excerpt,
    image: blog.coverImage || undefined,
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt,
    author: { "@type": "Person", name: blog.authorName },
    publisher: { "@type": "Organization", name: "TaxPeCharcha", url: siteUrl },
    mainEntityOfPage: `${siteUrl}/blog/${blog.slug}`,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: blog.categoryName,
        item: `${siteUrl}/category/${blog.categorySlug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: blog.title,
        item: `${siteUrl}/blog/${blog.slug}`,
      },
    ],
  };

  return (
    <>
      <ReadingProgressBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <article
        id="article-reading-root"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
        >
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-primary">
            Archive
          </Link>
          <span>/</span>
          <Link
            href={`/category/${blog.categorySlug}`}
            className="font-bold text-primary"
          >
            {blog.categoryName}
          </Link>
        </nav>

        {/* Broadsheet Editorial Header */}
        <header className="mx-auto max-w-4xl border-b-2 border-foreground pb-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em]">
            <Link
              href={`/category/${blog.categorySlug}`}
              className="font-bold text-primary hover:underline"
            >
              {blog.categoryName}
            </Link>
            {blog.financialYear ? (
              <span className="rounded-xs border border-border bg-surface px-2.5 py-0.5 text-foreground">
                FY {blog.financialYear}
                {blog.assessmentYear ? ` · AY ${blog.assessmentYear}` : ""}
              </span>
            ) : null}
            {blog.effectiveDate ? (
              <span className="text-muted-foreground">
                EFFECTIVE {formatDate(blog.effectiveDate)}
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 font-editorial text-3xl font-medium leading-[1.09] tracking-[-0.025em] text-foreground sm:text-5xl lg:text-[3.4rem]">
            {blog.title}
          </h1>

          {blog.subtitle ? (
            <p className="mt-4 font-editorial text-xl leading-relaxed text-muted-foreground">
              {blog.subtitle}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-navy font-mono text-xs font-bold text-white">
                {blog.authorName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <span>{blog.authorName}</span>
                  <UserCheck className="h-3.5 w-3.5 text-emerald" />
                </div>
                <p className="text-xs text-muted-foreground">
                  {blog.authorDesignation || "TaxPeCharcha Editorial Desk"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-muted-foreground">
              <span>
                PUBLISHED {formatDate(blog.publishedAt || blog.createdAt)}
              </span>
              {blog.updatedAt && blog.updatedAt !== blog.createdAt ? (
                <span>UPDATED {formatDate(blog.updatedAt)}</span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {blog.readingTimeMinutes} MIN
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {blog.views.toLocaleString()}
              </span>
            </div>
          </div>
        </header>

        {/* Wide Editorial Hero Image */}
        {blog.coverImage ? (
          <div className="relative mx-auto mt-10 aspect-[16/9] max-w-5xl overflow-hidden rounded-sm border border-border-strong bg-background-elevated">
            <Image
              src={blog.coverImage}
              alt={blog.coverImageAlt || blog.title}
              fill
              priority
              unoptimized
              className="object-cover"
            />
          </div>
        ) : null}

        {/* Editorial Body + Sticky Index Rail */}
        <div className="mx-auto mt-12 grid max-w-6xl gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {blog.aiSummary ? (
              <div className="border-l-2 border-primary bg-surface p-6">
                <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Executive Summary
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  {blog.aiSummary}
                </p>
              </div>
            ) : null}

            {blog.keyTakeaways && blog.keyTakeaways.length > 0 ? (
              <div className="border-t border-b border-border bg-surface p-6">
                <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">
                  Key Compliance Takeaways
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {blog.keyTakeaways.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <BilingualArticleBody
              title={blog.title}
              titleHi={blog.titleHi}
              excerpt={blog.excerpt}
              excerptHi={blog.excerptHi}
              htmlEn={htmlEn}
              htmlHi={htmlHi}
            />

            {blog.officialCitations && blog.officialCitations.length > 0 ? (
              <div className="border-t border-b border-border bg-surface p-6">
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-foreground">
                  Official Government Citations
                </h3>
                <ul className="mt-3 space-y-2">
                  {blog.officialCitations.map((ref, idx) => (
                    <li key={idx}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {ref.title}
                          {ref.authority ? ` (${ref.authority})` : ""}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="flex items-start gap-3 border-l-2 border-amber-500 bg-surface p-5 text-xs leading-relaxed text-muted-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <p>
                <strong className="text-foreground">Editorial Notice:</strong>{" "}
                Published for educational tax &amp; compliance literacy as of the
                stated effective date. Verify circulars on official portals
                (incometax.gov.in / gst.gov.in) or consult a practising
                Chartered Accountant prior to statutory filing.
              </p>
            </div>

            {blog.tags.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {blog.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/tags/${tag.toLowerCase().replace(/\s+/g, "-")}`}
                    className="rounded-sm border border-border bg-surface px-3 py-1 font-mono text-[11px] text-muted-foreground hover:border-primary hover:text-primary"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : null}

            <ArticleInteractiveBar
              blogId={blog.id}
              blogSlug={blog.slug}
              blogTitle={blog.title}
              categoryName={blog.categoryName}
              coverImage={blog.coverImage}
              initialHelpful={blog.helpfulCount}
              initialNotHelpful={blog.notHelpfulCount}
            />

            {(prevBlog || nextBlog) && (
              <div className="grid gap-6 border-t border-border pt-8 sm:grid-cols-2">
                {prevBlog ? (
                  <Link
                    href={`/blog/${prevBlog.slug}`}
                    className="group border-t border-border pt-3 transition-colors hover:border-primary"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <ArrowLeft className="h-3 w-3" /> Previous Brief
                    </span>
                    <p className="mt-1.5 line-clamp-2 font-editorial text-lg font-medium text-foreground group-hover:text-primary">
                      {prevBlog.title}
                    </p>
                  </Link>
                ) : (
                  <div />
                )}
                {nextBlog ? (
                  <Link
                    href={`/blog/${nextBlog.slug}`}
                    className="group border-t border-border pt-3 text-right transition-colors hover:border-primary"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Next Brief <ArrowRight className="h-3 w-3" />
                    </span>
                    <p className="mt-1.5 line-clamp-2 font-editorial text-lg font-medium text-foreground group-hover:text-primary">
                      {nextBlog.title}
                    </p>
                  </Link>
                ) : null}
              </div>
            )}
          </div>

          <aside className="space-y-6 border-t border-border pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div className="sticky top-24 space-y-6">
              <ArticleToc headings={headings} />

              <div className="border border-border bg-surface p-6">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">
                  ADVISORY DESK
                </p>
                <h3 className="mt-1.5 font-editorial text-xl font-medium text-foreground">
                  Need Case-Specific Review?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  Submit a structured consultation inquiry for direct CA or GST
                  practitioner guidance.
                </p>
                <Link
                  href="/book-consultation"
                  className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-navy px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white transition hover:bg-primary dark:bg-primary"
                >
                  Request Inquiry <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {relatedBlogs.length > 0 ? (
          <section className="mx-auto mt-16 max-w-6xl border-t-2 border-foreground pt-10">
            <h2 className="font-editorial text-3xl font-medium text-foreground">
              Further Reading
            </h2>
            <div className="mt-6 grid gap-8 md:grid-cols-3">
              {relatedBlogs.map((rel) => (
                <ArticleCard key={rel.id} blog={rel} variant="standard" />
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </>
  );
}

export default function BlogDetailPage(props: BlogDetailProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12">
          <div className="h-12 w-3/4 animate-pulse rounded-sm bg-background-elevated" />
          <div className="mt-6 h-80 animate-pulse rounded-sm bg-background-elevated" />
        </div>
      }
    >
      <BlogDetailContent params={props.params} />
    </Suspense>
  );
}
