"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { Blog } from "@/types/database";

export type ArticleVariant =
  | "featured"
  | "horizontal"
  | "compact"
  | "standard"
  | "numbered";

function CoverPlaceholder({
  categoryName,
  financialYear,
}: {
  categoryName: string;
  financialYear?: string;
}) {
  return (
    <div className="bg-editorial-ledger flex h-full w-full flex-col justify-between bg-background-elevated p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
          {categoryName}
        </span>
        {financialYear ? (
          <span className="font-mono text-[10px] text-muted-foreground">
            FY {financialYear}
          </span>
        ) : null}
      </div>
      <div className="border-t border-border-strong pt-3">
        <p className="font-editorial text-lg font-medium italic text-foreground/75">
          TaxPeCharcha Brief
        </p>
      </div>
    </div>
  );
}

export function ArticleCard({
  blog,
  variant = "standard",
  rank,
}: {
  blog: Blog;
  variant?: ArticleVariant;
  rank?: number;
}) {
  const pubDate = formatDate(blog.publishedAt || blog.createdAt);

  if (variant === "numbered") {
    return (
      <article className="group flex items-baseline gap-5 border-b border-border py-4.5 last:border-b-0">
        <span className="w-8 shrink-0 font-editorial text-2xl italic text-muted-foreground transition-colors group-hover:text-primary">
          {String(rank ?? 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.12em]">
            <Link
              href={`/category/${blog.categorySlug}`}
              className="font-semibold text-primary hover:underline"
            >
              {blog.categoryName}
            </Link>
            {blog.financialYear ? (
              <span className="text-muted-foreground">FY {blog.financialYear}</span>
            ) : null}
          </div>
          <Link href={`/blog/${blog.slug}`}>
            <h3 className="font-editorial text-lg font-medium leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2">
              {blog.title}
            </h3>
          </Link>
          <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
            {pubDate} · {blog.readingTimeMinutes || 4} MIN READ
          </p>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group border-b border-border py-4 first:pt-0 last:border-b-0 last:pb-0">
        <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          <Link
            href={`/category/${blog.categorySlug}`}
            className="font-semibold text-primary hover:underline"
          >
            {blog.categoryName}
          </Link>
          <span className="text-muted-foreground">{pubDate}</span>
        </div>
        <Link href={`/blog/${blog.slug}`}>
          <h3 className="font-heading text-[15px] font-bold leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2">
            {blog.title}
          </h3>
        </Link>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group grid gap-4 border-b border-border py-4 first:pt-0 last:border-b-0 sm:grid-cols-12 sm:items-center">
        <Link
          href={`/blog/${blog.slug}`}
          className="relative aspect-[3/2] w-full overflow-hidden rounded-sm border border-border bg-background-elevated sm:col-span-4"
        >
          {blog.coverImage ? (
            <Image
              src={blog.coverImage}
              alt={blog.coverImageAlt || blog.title}
              fill
              sizes="(max-width: 768px) 100vw, 220px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <CoverPlaceholder
              categoryName={blog.categoryName}
              financialYear={blog.financialYear}
            />
          )}
        </Link>

        <div className="min-w-0 sm:col-span-8">
          <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
            <span className="font-semibold text-primary">
              {blog.categoryName}
            </span>
            {blog.financialYear ? (
              <>
                <span className="text-border-strong">/</span>
                <span className="text-muted-foreground">FY {blog.financialYear}</span>
              </>
            ) : null}
          </div>
          <Link href={`/blog/${blog.slug}`}>
            <h3 className="font-editorial text-xl font-medium leading-[1.28] text-foreground transition-colors group-hover:text-primary line-clamp-2">
              {blog.title}
            </h3>
          </Link>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
            {blog.excerpt}
          </p>
          <p className="mt-2.5 font-mono text-[11px] text-muted-foreground">
            {pubDate} · {blog.readingTimeMinutes || 4} min read
          </p>
        </div>
      </article>
    );
  }

  if (variant === "featured") {
    return (
      <article className="group grid gap-6 border-b border-border pb-8 lg:grid-cols-12 lg:items-stretch lg:border-b-0 lg:pb-0">
        <Link
          href={`/blog/${blog.slug}`}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-sm border border-border bg-background-elevated lg:col-span-7 lg:aspect-auto lg:min-h-[360px]"
        >
          {blog.coverImage ? (
            <Image
              src={blog.coverImage}
              alt={blog.coverImageAlt || blog.title}
              fill
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <CoverPlaceholder
              categoryName={blog.categoryName}
              financialYear={blog.financialYear}
            />
          )}
        </Link>

        <div className="flex flex-col justify-between border-t border-border pt-4 lg:col-span-5 lg:border-t lg:pt-5">
          <div>
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
              <Link
                href={`/category/${blog.categorySlug}`}
                className="font-semibold text-primary hover:underline"
              >
                {blog.categoryName}
              </Link>
              {blog.financialYear ? (
                <span className="text-muted-foreground">FY {blog.financialYear}</span>
              ) : null}
            </div>

            <Link href={`/blog/${blog.slug}`}>
              <h3 className="mt-3 font-editorial text-2xl font-medium leading-[1.18] tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-3xl">
                {blog.title}
              </h3>
            </Link>

            <p className="mt-3 text-sm leading-relaxed text-muted-foreground line-clamp-3">
              {blog.excerpt}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border pt-3.5 font-mono text-[11px] text-muted-foreground">
            <span>
              {blog.authorName} · {pubDate}
            </span>
            <Link
              href={`/blog/${blog.slug}`}
              className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors group-hover:text-primary"
            >
              Read Brief
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  // Standard Editorial Column Card (no puffy box border, crisp underline + image aspect)
  return (
    <article className="group flex h-full flex-col justify-between border-t border-border pt-4">
      <div>
        <Link
          href={`/blog/${blog.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden rounded-sm border border-border bg-background-elevated"
        >
          {blog.coverImage ? (
            <Image
              src={blog.coverImage}
              alt={blog.coverImageAlt || blog.title}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <CoverPlaceholder
              categoryName={blog.categoryName}
              financialYear={blog.financialYear}
            />
          )}
        </Link>

        <div className="mt-4 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          <Link
            href={`/category/${blog.categorySlug}`}
            className="font-semibold text-primary hover:underline"
          >
            {blog.categoryName}
          </Link>
          {blog.financialYear ? (
            <span className="text-muted-foreground">FY {blog.financialYear}</span>
          ) : null}
        </div>

        <Link href={`/blog/${blog.slug}`}>
          <h3 className="mt-2 font-editorial text-xl font-medium leading-[1.24] text-foreground transition-colors group-hover:text-primary line-clamp-2">
            {blog.title}
          </h3>
        </Link>

        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground line-clamp-2">
          {blog.excerpt}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        <span>{pubDate}</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {blog.readingTimeMinutes || 4} MIN
        </span>
      </div>
    </article>
  );
}
