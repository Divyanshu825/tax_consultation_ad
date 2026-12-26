"use client";

import { AlertTriangle, CheckCircle2, Globe, Search } from "lucide-react";
import { stripHtml } from "@/lib/utils/format";

interface SeoAnalyzerProps {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  coverImageAlt: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  existingLinks?: Array<{ title: string; slug: string }>;
}

export function SeoAnalyzerPanel({
  title,
  slug,
  excerpt,
  contentHtml,
  coverImageAlt,
  seoTitle,
  metaDescription,
  focusKeyword,
  existingLinks = [],
}: SeoAnalyzerProps) {
  const effectiveTitle = (seoTitle || title).trim();
  const effectiveDesc = (metaDescription || excerpt).trim();
  const plainText = stripHtml(contentHtml);
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;
  const kw = focusKeyword.trim().toLowerCase();

  const checks = [
    {
      label: "SEO Title length (30-60 chars optimal)",
      pass: effectiveTitle.length >= 30 && effectiveTitle.length <= 65,
      points: 20,
      hint: `Current: ${effectiveTitle.length} chars`,
    },
    {
      label: "Meta Description (110-160 chars optimal)",
      pass: effectiveDesc.length >= 100 && effectiveDesc.length <= 165,
      points: 20,
      hint: `Current: ${effectiveDesc.length} chars`,
    },
    {
      label: "Focus keyword present in Title & Body",
      pass:
        kw.length > 0 &&
        effectiveTitle.toLowerCase().includes(kw) &&
        plainText.toLowerCase().includes(kw),
      points: 20,
      hint: kw ? `Keyword: "${focusKeyword}"` : "Set a focus keyword",
    },
    {
      label: "Article depth (at least 300 words)",
      pass: wordCount >= 300,
      points: 20,
      hint: `${wordCount} words written`,
    },
    {
      label: "Cover image descriptive Alt Text",
      pass: coverImageAlt.trim().length >= 5,
      points: 10,
      hint: coverImageAlt ? "Alt text set" : "Missing cover image alt text",
    },
    {
      label: "Structured headings (H2 / H3) in body",
      pass: /<h[23][^>]*>/i.test(contentHtml),
      points: 10,
      hint: /<h[23][^>]*>/i.test(contentHtml)
        ? "Headings present"
        : "Add H2/H3 section headings",
    },
  ];

  const score = checks.reduce((acc, c) => acc + (c.pass ? c.points : 0), 0);

  return (
    <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[var(--brand-royal)]" />
          <h3 className="font-heading text-sm font-bold text-[var(--text-primary)]">
            Transparent SEO Quality Check
          </h3>
        </div>
        <span
          className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${
            score >= 80
              ? "bg-[var(--brand-emerald)]/15 text-[var(--brand-emerald)]"
              : score >= 50
              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              : "bg-rose-500/15 text-rose-500"
          }`}
        >
          {score} / 100
        </span>
      </div>

      {/* Google Search Snippet Preview */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-4">
        <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          <Search className="h-3 w-3" /> Google Search Preview
        </p>
        <p className="truncate text-xs text-[var(--brand-emerald)]">
          taxpecharcha.in/blog/{slug || "article-slug"}
        </p>
        <p className="mt-0.5 line-clamp-1 text-base font-medium text-[#1a0dab] dark:text-[#8ab4f8]">
          {effectiveTitle || "Untitled TaxPeCharcha Article"}
        </p>
        <p className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)]">
          {effectiveDesc || "Add a meta description or excerpt for search engines."}
        </p>
      </div>

      {/* Measurable Checklist */}
      <ul className="space-y-2 text-xs">
        {checks.map((chk) => (
          <li
            key={chk.label}
            className="flex items-start justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2"
          >
            <div className="flex items-start gap-2">
              {chk.pass ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-emerald)]" />
              ) : (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              )}
              <div>
                <p className="font-medium text-[var(--text-primary)]">
                  {chk.label}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {chk.hint}
                </p>
              </div>
            </div>
            <span className="shrink-0 font-bold text-[var(--text-secondary)]">
              {chk.pass ? `+${chk.points}` : "0"}
            </span>
          </li>
        ))}
      </ul>

      {existingLinks.length > 0 ? (
        <div className="border-t border-[var(--border)] pt-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Suggested Internal Article Links
          </p>
          <ul className="mt-2 space-y-1 text-xs text-[var(--brand-royal)]">
            {existingLinks.slice(0, 4).map((item) => (
              <li key={item.slug} className="truncate">
                /blog/{item.slug} — {item.title}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
