import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { ReadingProgressBar } from "@/components/blog/ReadingProgressBar";
import { NewsletterForm } from "@/components/common/NewsletterForm";
import { DEFAULT_BLOGS } from "@/lib/default-data";
import {
  getPublishedBlogBySlug,
  queryPublishedBlogs,
} from "@/services/blog.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog =
    (await getPublishedBlogBySlug(slug)) ??
    DEFAULT_BLOGS.find((b) => b.slug === slug) ??
    null;
  if (!blog || blog.status !== "published") {
    return { title: "Article Not Found" };
  }

  return {
    title: blog.seo?.seoTitle || blog.title,
    description: blog.seo?.metaDescription || blog.excerpt,
    openGraph: {
      title: blog.seo?.seoTitle || blog.title,
      description: blog.seo?.metaDescription || blog.excerpt,
      type: "article",
      images: blog.seo?.ogImage || blog.coverImage ? [blog.seo?.ogImage || blog.coverImage] : [],
    },
  };
}

async function BlogDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog =
    (await getPublishedBlogBySlug(slug)) ??
    DEFAULT_BLOGS.find((b) => b.slug === slug) ??
    null;

  if (!blog || blog.status !== "published") {
    notFound();
  }

  const { items: fetchedBlogs } = await queryPublishedBlogs({ limit: 4 }).catch(() => ({ items: [] }));
  const allBlogs = fetchedBlogs.length > 0 ? fetchedBlogs : DEFAULT_BLOGS;
  const related = allBlogs.filter((b) => b.id !== blog.id).slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: blog.excerpt,
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt,
    author: {
      "@type": "Person",
      name: blog.authorName || "TaxPeCharcha Editorial",
    },
  };

  return (
    <div className="bg-background">
      <ReadingProgressBar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all articles
        </Link>

        <header className="mt-6 border-b border-border pb-8">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-md bg-secondary-soft px-2.5 py-1 font-semibold text-secondary">
              {blog.categoryName || "Insights"}
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {blog.readingTimeMinutes || 5} min read
            </span>
            {blog.publishedAt && (
              <span className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            )}
          </div>

          <h1 className="mt-5 font-serif text-3xl font-semibold leading-tight text-heading sm:text-4xl lg:text-[2.75rem]">
            {blog.title}
          </h1>

          {blog.subtitle && (
            <p className="mt-3 text-lg text-foreground">{blog.subtitle}</p>
          )}

          <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
            <User className="h-4 w-4 text-secondary" />
            <span className="font-medium text-heading">
              {blog.authorName || "TaxPeCharcha Editorial"}
            </span>
          </div>
        </header>

        {blog.coverImage && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-border">
            <img
              src={blog.coverImage}
              alt={blog.coverImageAlt || blog.title}
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        )}

        {/* Article Body */}
        <div
          className="tpc-prose mt-10"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        {/* Educational Disclaimer */}
        <div className="mt-12 rounded-xl border border-border bg-surface p-5 text-xs leading-relaxed text-muted-foreground">
          <strong>Educational Disclaimer:</strong> Tax laws and compliance
          provisions in India are subject to periodic amendments. This article
          is published for general educational purposes and does not constitute
          individualized professional advice.
        </div>

        {/* Newsletter */}
        <div className="mt-10 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="font-serif text-xl font-semibold text-heading">
            Stay updated on Indian tax &amp; GST changes
          </h2>
          <p className="mt-1.5 text-sm text-foreground">
            Receive practical compliance briefs directly in your inbox.
          </p>
          <div className="mt-4 max-w-md">
            <NewsletterForm />
          </div>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="mt-14 border-t border-border pt-10">
            <h2 className="font-serif text-2xl font-semibold text-heading">
              Related Articles
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/blogs/${item.slug}`}
                  className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-secondary"
                >
                  <span className="text-[11px] font-semibold text-secondary">
                    {item.categoryName}
                  </span>
                  <h3 className="mt-2 font-serif text-base font-semibold text-heading">
                    {item.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
}

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <BlogDetailContent params={params} />
    </Suspense>
  );
}
