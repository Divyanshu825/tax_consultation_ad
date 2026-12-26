import { NextResponse } from "next/server";
import { runUnifiedSearch } from "@/services/search.service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || undefined;
  const tag = searchParams.get("tag") || undefined;
  const limit = Math.min(20, Math.max(1, Number(searchParams.get("limit")) || 8));

  const result = await runUnifiedSearch({
    query: q,
    categorySlug: category,
    tagSlug: tag,
    limit,
  });

  return NextResponse.json({
    articles: result.articles.map((b) => ({
      id: b.id,
      title: b.title,
      titleHi: b.titleHi,
      slug: b.slug,
      excerpt: b.excerpt,
      categoryName: b.categoryName,
      categorySlug: b.categorySlug,
      financialYear: b.financialYear,
      readingTimeMinutes: b.readingTimeMinutes,
      publishedAt: b.publishedAt || b.createdAt,
    })),
    categories: result.categories,
    tags: result.tags,
    faqs: result.faqs,
    totalArticles: result.totalArticles,
  });
}
