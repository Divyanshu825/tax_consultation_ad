"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, HelpCircle, History, Search, Tag as TagIcon, X } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import type { Category, FaqEntry, Tag } from "@/types/database";

interface SearchArticleHit {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  categoryName: string;
  categorySlug: string;
  financialYear: string;
  readingTimeMinutes: number;
}

const POPULAR_SEARCHES = [
  "New Tax Regime",
  "Section 80C",
  "GST ITC",
  "HRA Exemption",
  "TDS 194J",
  "Advance Tax",
];

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={i}
            className="rounded bg-blue-soft px-0.5 font-semibold text-primary"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

export function SearchModal({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchOpen = useUiStore((s) => s.searchOpen);
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [articles, setArticles] = useState<SearchArticleHit[]>([]);
  const [matchedTags, setMatchedTags] = useState<Tag[]>([]);
  const [matchedFaqs, setMatchedFaqs] = useState<FaqEntry[]>([]);
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const t = window.setTimeout(() => {
      try {
        const stored = JSON.parse(localStorage.getItem("tpc-search-history") || "[]");
        if (Array.isArray(stored)) setHistory(stored.slice(0, 5));
      } catch {
        setHistory([]);
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "6" });
        if (query.trim()) params.set("q", query.trim());
        if (selectedCategory) params.set("category", selectedCategory);
        const res = await fetch(`/api/public/search?${params.toString()}`);
        const data = (await res.json()) as {
          articles?: SearchArticleHit[];
          tags?: Tag[];
          faqs?: FaqEntry[];
        };
        setArticles(data.articles || []);
        setMatchedTags(data.tags || []);
        setMatchedFaqs(data.faqs || []);
      } catch {
        // Ignore network error
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => window.clearTimeout(timer);
  }, [searchOpen, query, selectedCategory]);

  const saveHistory = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    try {
      const next = [clean, ...history.filter((h) => h !== clean)].slice(0, 5);
      localStorage.setItem("tpc-search-history", JSON.stringify(next));
      setHistory(next);
    } catch {
      // Ignore storage error
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveHistory(query);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedCategory) params.set("category", selectedCategory);
    setSearchOpen(false);
    router.push(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-14 sm:pt-20">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-navy/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-b border-border px-5 py-4"
            >
              <Search className="h-5 w-5 shrink-0 text-primary" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tax articles, GST circulars, TDS sections, FAQs..."
                className="h-10 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {/* Category Filters */}
            <div className="flex flex-wrap items-center gap-2 border-b border-border bg-background-elevated/60 px-5 py-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Filter:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  selectedCategory === ""
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface text-foreground border border-border hover:border-primary"
                }`}
              >
                All Topics
              </button>
              {categories.slice(0, 5).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    selectedCategory === cat.slug
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface text-foreground border border-border hover:border-primary"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="max-h-[58vh] space-y-5 overflow-y-auto p-5">
              {/* History & Popular Searches when empty */}
              {!query.trim() && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {history.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <History className="h-3.5 w-3.5" />
                        Recent Searches
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {history.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setQuery(term)}
                            className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground hover:border-primary"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Popular Topics
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground hover:border-primary hover:text-primary"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Article Results */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {loading ? "Searching..." : "Articles"}
                  </span>
                  <Link
                    href="/search"
                    onClick={() => setSearchOpen(false)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Open Full Search <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {articles.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
                    {query.trim()
                      ? `No articles matched "${query.trim()}". Try another keyword or explore our Tax Calculators.`
                      : "No published articles available yet."}
                  </div>
                ) : (
                  <div className="divide-y divide-border rounded-xl border border-border">
                    {articles.map((art) => (
                      <Link
                        key={art.id}
                        href={`/blog/${art.slug}`}
                        onClick={() => {
                          saveHistory(query);
                          setSearchOpen(false);
                        }}
                        className="flex items-start justify-between gap-4 p-3.5 transition-colors hover:bg-background-elevated/60"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center gap-2 text-[11px]">
                            <span className="rounded bg-blue-soft px-2 py-0.5 font-semibold text-primary">
                              {art.categoryName}
                            </span>
                            {art.financialYear && (
                              <span className="font-mono text-muted-foreground">
                                FY {art.financialYear}
                              </span>
                            )}
                          </div>
                          <p className="font-heading text-sm font-semibold text-foreground line-clamp-1">
                            <HighlightMatch text={art.title} query={query} />
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                            <HighlightMatch text={art.excerpt} query={query} />
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 pt-1 font-mono text-[11px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {art.readingTimeMinutes}m
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Matching Tags & FAQs */}
              {(matchedTags.length > 0 || matchedFaqs.length > 0) && query.trim() && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {matchedTags.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <TagIcon className="h-3.5 w-3.5" />
                        Tags
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {matchedTags.map((t) => (
                          <Link
                            key={t.id}
                            href={`/tags/${t.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="rounded-md border border-border bg-background px-2.5 py-1 text-xs hover:border-primary"
                          >
                            #{t.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchedFaqs.length > 0 && (
                    <div>
                      <p className="mb-2 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        <HelpCircle className="h-3.5 w-3.5" />
                        FAQs &amp; Glossary
                      </p>
                      <div className="space-y-1.5">
                        {matchedFaqs.slice(0, 3).map((f) => (
                          <Link
                            key={f.id}
                            href={f.kind === "glossary" ? "/tax-glossary" : "/faqs"}
                            onClick={() => setSearchOpen(false)}
                            className="block rounded-lg border border-border bg-background p-2 text-xs font-medium text-foreground hover:border-primary line-clamp-1"
                          >
                            {f.question}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
