import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Filter, Search, SlidersHorizontal } from "lucide-react";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { NewsletterForm } from "@/components/common/NewsletterForm";
import {
  getAllPublishedBlogs,
  getPublicCategories,
  getPublicTags,
  queryPublishedBlogs,
} from "@/services/blog.service";

export const metadata: Metadata = {
  title: "Tax & Compliance Knowledge Library",
  description:
    "Explore Income Tax guides, GST circulars, compliance updates, and bilingual financial articles curated by professionals.",
};

interface BlogListProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    tag?: string;
    lang?: string;
    sort?: string;
    page?: string;
  }>;
}

async function BlogListingContent({ searchParams }: BlogListProps) {
  const sp = await searchParams;
  const query = sp.q?.trim() ?? "";
  const categorySlug = sp.category?.trim() ?? "";
  const tagSlug = sp.tag?.trim() ?? "";
  const language = sp.lang === "en" || sp.lang === "hi" ? sp.lang : "all";
  const sort =
    sp.sort === "popular" || sp.sort === "views" ? sp.sort : "latest";
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const [result, categories, tags, allPublished] = await Promise.all([
    queryPublishedBlogs({
      categorySlug: categorySlug || undefined,
      tagSlug: tagSlug || undefined,
      query: query || undefined,
      language,
      sort,
      page,
      limit: 9,
    }),
    getPublicCategories(),
    getPublicTags(),
    getAllPublishedBlogs(),
  ]);

  const featuredBlog =
    !query && !categorySlug && !tagSlug && page === 1
      ? allPublished.find((b) => b.featured) ?? allPublished[0]
      : null;

  const trendingBlogs = allPublished.filter((b) => b.trending).slice(0, 5);

  const buildUrl = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = {
      q: query || undefined,
      category: categorySlug || undefined,
      tag: tagSlug || undefined,
      lang: language !== "all" ? language : undefined,
      sort: sort !== "latest" ? sort : undefined,
      page: undefined,
      ...overrides,
    };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return qs ? `/blog?${qs}` : "/blog";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Masthead Header */}
      <header className="border-b-2 border-foreground pb-8">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          EDITORIAL ARCHIVE · INDIA TAX &amp; FINANCE
        </span>
        <h1 className="mt-3 font-editorial text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          Tax, GST &amp; Regulatory Briefings
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Structured analysis of Income Tax rules, GST compliance, CBDT/CBIC
          circulars, and practical taxpayer guides.
        </p>

        {/* Architectural Filter Bar */}
        <form
          action="/blog"
          method="GET"
          className="mt-7 grid gap-3 border-t border-b border-border bg-surface p-3.5 md:grid-cols-12"
        >
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Search section 80C, ITC, HRA, 194J..."
              className="w-full rounded-sm border border-border bg-background py-2 pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>
          <div className="md:col-span-3">
            <select
              name="category"
              defaultValue={categorySlug}
              className="w-full rounded-sm border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              name="sort"
              defaultValue={sort}
              className="w-full rounded-sm border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
            >
              <option value="latest">Latest First</option>
              <option value="popular">Most Popular</option>
              <option value="views">Most Viewed</option>
            </select>
          </div>
          <div className="flex gap-2 md:col-span-2">
            <select
              name="lang"
              defaultValue={language}
              className="w-full rounded-sm border border-border bg-background px-2.5 py-2 text-xs text-foreground outline-none focus:border-primary"
            >
              <option value="all">EN / HI</option>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-navy px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white transition hover:bg-primary dark:bg-primary"
            >
              <Filter className="h-3.5 w-3.5" />
              Apply
            </button>
          </div>
        </form>

        {/* Category Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link
            href={buildUrl({ category: undefined })}
            className={`rounded-sm px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              !categorySlug
                ? "bg-navy text-white dark:bg-primary"
                : "border border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            All Desks
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={buildUrl({ category: cat.slug })}
              className={`rounded-sm px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                categorySlug === cat.slug
                  ? "bg-navy text-white dark:bg-primary"
                  : "border border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </header>

      {/* Featured Article */}
      {featuredBlog ? (
        <section className="border-b border-border py-10">
          <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
            LEAD FEATURE
          </p>
          <ArticleCard blog={featuredBlog} variant="featured" />
        </section>
      ) : null}

      {/* Main Grid + Trending Rail */}
      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-6 flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-editorial text-2xl font-medium text-foreground">
              {query
                ? `Search results for "${query}"`
                : categorySlug
                ? `Desk Dispatches (${result.total})`
                : `Published Briefings (${result.total})`}
            </h2>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Page {result.page} / {result.totalPages}
            </span>
          </div>

          {result.items.length === 0 ? (
            <div className="border border-dashed border-border bg-surface p-12 text-center">
              <p className="font-editorial text-xl font-medium text-foreground">
                No matching articles found
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {allPublished.length === 0
                  ? "No articles have been published in the CMS yet. Administrators can publish articles from /admin/blogs."
                  : "Try clearing filters or searching another tax keyword."}
              </p>
              <Link
                href="/blog"
                className="mt-5 inline-flex items-center rounded-sm bg-navy px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white dark:bg-primary"
              >
                Reset Filters
              </Link>
            </div>
          ) : (
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
              {result.items.map((blog) => (
                <ArticleCard key={blog.id} blog={blog} variant="standard" />
              ))}
            </div>
          )}

          {result.totalPages > 1 ? (
            <div className="mt-12 flex items-center justify-center gap-2 border-t border-border pt-6">
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                (p) => (
                  <Link
                    key={p}
                    href={buildUrl({ page: String(p) })}
                    className={`rounded-sm px-3.5 py-2 font-mono text-xs font-semibold transition-colors ${
                      p === result.page
                        ? "bg-navy text-white dark:bg-primary"
                        : "border border-border bg-surface text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {p}
                  </Link>
                )
              )}
            </div>
          ) : null}
        </div>

        <aside className="space-y-8 border-t border-border pt-8 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          {trendingBlogs.length > 0 ? (
            <div>
              <h3 className="border-b border-foreground pb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
                Trending Reads
              </h3>
              <div>
                {trendingBlogs.map((blog, idx) => (
                  <ArticleCard
                    key={blog.id}
                    blog={blog}
                    variant="numbered"
                    rank={idx + 1}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {tags.length > 0 ? (
            <div className="border-t border-border pt-6">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
                Topic Index
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.slice(0, 18).map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/tags/${tag.slug}`}
                    className="rounded-sm border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:border-primary hover:text-primary"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          <div className="border border-border bg-surface p-6">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
              DISPATCH
            </p>
            <h3 className="mt-1 font-editorial text-xl font-medium text-foreground">
              Weekly Tax Brief
            </h3>
            <p className="mt-1.5 text-xs text-muted-foreground">
              CBDT/CBIC circulars and due-date reminders directly in your inbox.
            </p>
            <div className="mt-4">
              <NewsletterForm source="blog-sidebar" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function BlogListingPage(props: BlogListProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-12 w-72 animate-pulse rounded-sm bg-background-elevated" />
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-sm bg-background-elevated"
              />
            ))}
          </div>
        </div>
      }
    >
      <BlogListingContent searchParams={props.searchParams} />
    </Suspense>
  );
}
