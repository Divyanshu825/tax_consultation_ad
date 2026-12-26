"use client";

import { useState } from "react";
import { Languages } from "lucide-react";
import { cn } from "@/lib/utils/format";

interface BilingualArticleBodyProps {
  title: string;
  titleHi?: string;
  excerpt: string;
  excerptHi?: string;
  htmlEn: string;
  htmlHi?: string;
}

export function BilingualArticleBody({
  title,
  titleHi,
  excerpt,
  excerptHi,
  htmlEn,
  htmlHi,
}: BilingualArticleBodyProps) {
  const hasHindi = Boolean(htmlHi && htmlHi.trim().length > 20);
  const [lang, setLang] = useState<"en" | "hi">("en");

  return (
    <div>
      {hasHindi ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
            <Languages className="h-4 w-4 text-[var(--brand-royal)]" />
            Available in English &amp; Hindi
          </span>
          <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={cn(
                "rounded-md px-3 py-1 transition-colors",
                lang === "en"
                  ? "bg-[var(--brand-royal)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              className={cn(
                "rounded-md px-3 py-1 transition-colors",
                lang === "hi"
                  ? "bg-[var(--brand-royal)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              हिंदी
            </button>
          </div>
        </div>
      ) : null}

      {lang === "hi" && titleHi ? (
        <div className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="font-heading text-xl font-bold text-[var(--text-primary)]">
            {titleHi}
          </h2>
          {excerptHi ? (
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {excerptHi}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="sr-only">{title} — {excerpt}</p>
      )}

      <div
        className="prose-editorial max-w-none"
        dangerouslySetInnerHTML={{
          __html: lang === "hi" && htmlHi ? htmlHi : htmlEn,
        }}
      />
    </div>
  );
}
