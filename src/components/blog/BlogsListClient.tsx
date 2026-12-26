"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import type { Blog, Category } from "@/types/database";

export function BlogsListClient({
  blogs,
  categories,
  initialCategory = "all",
}: {
  blogs: Blog[];
  categories: Category[];
  initialCategory?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesCat =
        selectedCategory === "all" ||
        blog.categorySlug === selectedCategory ||
        blog.categoryName.toLowerCase() === selectedCategory.toLowerCase();

      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        blog.title.toLowerCase().includes(q) ||
        blog.excerpt.toLowerCase().includes(q) ||
        blog.categoryName.toLowerCase().includes(q);

      return matchesCat && matchesQuery;
    });
  }, [blogs, selectedCategory, query]);

  return (
    <div>
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedCategory === "all"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface text-foreground hover:text-heading"
            }`}
          >
            All Topics
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === cat.slug
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-surface text-foreground hover:text-heading"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            className="w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-3 text-sm text-heading outline-none focus:border-secondary"
          />
        </div>
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-border bg-surface p-12 text-center">
          <p className="font-serif text-xl text-heading">No articles found</p>
          <p className="mt-2 text-sm text-foreground">
            Try clearing your search or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((blog) => (
            <Link
              key={blog.id}
              href={`/blogs/${blog.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-border-strong hover:shadow-sm"
            >
              <div>
                {blog.coverImage && (
                  <div className="relative h-44 w-full overflow-hidden border-b border-border">
                    <img
                      src={blog.coverImage}
                      alt={blog.coverImageAlt || blog.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-md bg-secondary-soft px-2.5 py-1 font-semibold text-secondary">
                      {blog.categoryName || "General"}
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {blog.readingTimeMinutes || 5} min
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-xl font-semibold leading-snug text-heading group-hover:text-secondary">
                    {blog.title}
                  </h2>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-foreground">
                    {blog.excerpt}
                  </p>
                </div>
              </div>

              <div className="mx-6 mb-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                <span>
                  {blog.publishedAt
                    ? new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Published"}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-secondary">
                  Read
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
