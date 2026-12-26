import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Search } from "lucide-react";
import { ArticleCard } from "@/components/blog/ArticleCard";
import {
  getAllPublishedBlogs,
  getPublicCategories,
  queryPublishedBlogs,
} from "@/services/blog.service";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; sort?: string; page?: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getPublicCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Category" };
  return {
    title: cat.seoTitle || `${cat.name} Articles & Compliance Guides`,
    description: cat.metaDescription || cat.description,
  };
}

async function CategoryContent({ params, searchParams }: CategoryPageProps) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const categories = await getPublicCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) {
    notFound();
  }

  const subcategories = categories.filter((c) => c.parentId === category.id);
  const relatedCategories = categories.filter((c) => c.id !== category.id);

  const query = sp.q?.trim() ?? "";
  const sort =
    sp.sort === "popular" || sp.sort === "views" ? sp.sort : "latest";
  const page = Math.max(1, Number(sp.page ?? "1") || 1);

  const [result, allBlogs] = await Promise.all([
    queryPublishedBlogs({
      categorySlug: slug,
      query: query || undefined,
      sort,
      page,
      limit: 9,
    }),
    getAllPublishedBlogs(),
  ]);

  const categoryBlogs = allBlogs.filter((b) => b.categorySlug === slug);
  const featured =
    categoryBlogs.find((b) => b.featured) ?? categoryBlogs[0] ?? null;
  const popular = [...categoryBlogs]
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Editorial Desk Masthead */}
      <header className="border-b-2 border-foreground pb-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
              EDITORIAL DESK · /{category.slug}
            </span>
            <h1 className="mt-2 font-editorial text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
              {category.name}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {category.description}
            </p>
          </div>

          <form
            action={`/category/${slug}`}
            method="GET"
            className="flex flex-wrap gap-2"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder={`Filter ${category.name}...`}
                className="rounded-sm border border-border bg-surface py-2 pl-8 pr-3 text-xs outline-none focus:border-primary"
              />
            </div>
            <select
              name="sort"
              defaultValue={sort}
              className="rounded-sm border border-border bg-surface px-3 py-2 text-xs outline-none focus:border-primary"
            >
              <option value="latest">Latest</option>
              <option value="popular">Popular</option>
            </select>
            <button
              type="submit"
              className="rounded-sm bg-navy px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white dark:bg-primary"
            >
              Filter
            </button>
          </form>
        </div>

        {subcategories.length > 0 ? (
          <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-4">
            {subcategories.map((sub) => (
              <Link
                key={sub.id}
                href={`/category/${sub.slug}`}
                className="rounded-sm border border-border bg-surface px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground hover:border-primary"
              >
                {sub.name}
              </Link>
            ))}
          </div>
        ) : null}
      </header>

      {/* Featured Lead */}
      {featured && page === 1 && !query ? (
        <section className="border-b border-border py-10">
          <ArticleCard blog={featured} variant="featured" />
        </section>
      ) : null}

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="mb-6 border-b border-border pb-3 font-editorial text-2xl font-medium text-foreground">
            {category.name} Briefings ({result.total})
          </h2>

          {result.items.length === 0 ? (
            <div className="border border-dashed border-border bg-surface p-10 text-center text-sm text-muted-foreground">
              No published articles in {category.name} match your filter yet.
            </div>
          ) : (
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
              {result.items.map((blog) => (
                <ArticleCard key={blog.id} blog={blog} variant="standard" />
              ))}
            </div>
          )}

          {result.totalPages > 1 ? (
            <div className="mt-10 flex justify-center gap-2 border-t border-border pt-6">
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                (p) => (
                  <Link
                    key={p}
                    href={`/category/${slug}?page=${p}${
                      query ? `&q=${encodeURIComponent(query)}` : ""
                    }&sort=${sort}`}
                    className={`rounded-sm px-3.5 py-2 font-mono text-xs font-semibold ${
                      p === result.page
                        ? "bg-navy text-white dark:bg-primary"
                        : "border border-border bg-surface text-muted-foreground"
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
          {popular.length > 0 ? (
            <div>
              <h3 className="border-b border-foreground pb-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
                Most Read in {category.name}
              </h3>
              <div>
                {popular.map((blog, idx) => (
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

          <div className="border-t border-border pt-6">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
              Other Desks
            </h3>
            <ul className="mt-3 divide-y divide-border border-t border-b border-border bg-surface">
              {relatedCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="flex items-center justify-between px-4 py-3 text-sm text-foreground transition hover:bg-background hover:text-primary"
                  >
                    <span className="font-medium">{cat.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="h-44 animate-pulse rounded-sm bg-background-elevated" />
        </div>
      }
    >
      <CategoryContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
}
