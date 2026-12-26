import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FolderOpen, Hash, HelpCircle, Search } from "lucide-react";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { runUnifiedSearch } from "@/services/search.service";

export const metadata: Metadata = {
  title: "Search Tax Knowledge Base",
  description:
    "Search Income Tax guides, GST circulars, categories, tags, and FAQs on TaxPeCharcha.",
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

async function SearchResultsContent({ searchParams }: SearchPageProps) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const categorySlug = sp.category?.trim() ?? "";

  const results = q
    ? await runUnifiedSearch({
        query: q,
        categorySlug: categorySlug || undefined,
      })
    : { articles: [], categories: [], tags: [], faqs: [], totalArticles: 0 };

  const totalMatches =
    results.totalArticles +
    results.categories.length +
    results.tags.length +
    results.faqs.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b-2 border-foreground pb-8">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          ARCHIVE SEARCH ENGINE
        </span>
        <h1 className="mt-2 font-editorial text-3xl font-medium text-foreground sm:text-4xl">
          Search TaxPeCharcha Knowledge Base
        </h1>

        <form
          action="/search"
          method="GET"
          className="mt-6 flex border border-border-strong bg-surface p-1.5"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search section 87A, GSTR-3B, TDS 194C, capital gains..."
              className="w-full bg-transparent py-2.5 pl-10 pr-4 text-sm text-foreground outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-sm bg-navy px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-primary dark:bg-primary"
          >
            Search
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <span>TRENDING QUERIES:</span>
          {[
            "New Tax Regime",
            "GST Return",
            "HRA Exemption",
            "TDS",
            "Capital Gains",
          ].map((term) => (
            <Link
              key={term}
              href={`/search?q=${encodeURIComponent(term)}`}
              className="rounded-sm border border-border bg-surface px-2.5 py-0.5 hover:border-primary hover:text-primary"
            >
              {term}
            </Link>
          ))}
        </div>
      </div>

      {q ? (
        <div className="mt-8 space-y-10">
          <p className="font-mono text-xs text-muted-foreground">
            <strong className="text-foreground">{totalMatches}</strong>{" "}
            matching items found for &ldquo;{q}&rdquo;
          </p>

          {results.categories.length > 0 ? (
            <section>
              <h2 className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
                <FolderOpen className="h-3.5 w-3.5 text-primary" />
                Categories
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {results.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="flex items-center justify-between border border-border bg-surface p-4 hover:border-primary"
                  >
                    <div>
                      <p className="font-heading text-sm font-bold text-foreground">
                        {cat.name}
                      </p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {cat.description}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-primary" />
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {results.tags.length > 0 ? (
            <section>
              <h2 className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
                <Hash className="h-3.5 w-3.5 text-emerald" />
                Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {results.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/tags/${tag.slug}`}
                    className="rounded-sm border border-border bg-surface px-3 py-1 font-mono text-xs font-semibold text-foreground hover:border-primary"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <section>
            <h2 className="mb-5 border-b border-border pb-2.5 font-editorial text-2xl font-medium text-foreground">
              Articles ({results.articles.length})
            </h2>
            {results.articles.length === 0 ? (
              <div className="border border-dashed border-border bg-surface p-8 text-center text-sm text-muted-foreground">
                No published articles matched &ldquo;{q}&rdquo;.
              </div>
            ) : (
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {results.articles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    blog={article}
                    variant="standard"
                  />
                ))}
              </div>
            )}
          </section>

          {results.faqs.length > 0 ? (
            <section>
              <h2 className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
                <HelpCircle className="h-3.5 w-3.5 text-primary" />
                FAQs ({results.faqs.length})
              </h2>
              <div className="divide-y divide-border border-t border-b border-border bg-surface">
                {results.faqs.map((faq) => (
                  <div key={faq.id} className="p-5">
                    <p className="font-heading text-sm font-bold text-foreground">
                      {faq.question}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default function SearchPage(props: SearchPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="h-36 animate-pulse rounded-sm bg-background-elevated" />
        </div>
      }
    >
      <SearchResultsContent searchParams={props.searchParams} />
    </Suspense>
  );
}
