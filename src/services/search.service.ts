import {
  getAllPublishedBlogs,
  getPublicCategories,
  getPublicTags,
} from "@/services/blog.service";
import { getPublicFaqsAndGlossary } from "@/services/compliance.service";
import type { Blog, Category, FaqEntry, Tag } from "@/types/database";

export interface UnifiedSearchResult {
  articles: Blog[];
  categories: Category[];
  tags: Tag[];
  faqs: FaqEntry[];
  totalArticles: number;
}

export interface SearchEngineProvider {
  search: (params: {
    query: string;
    categorySlug?: string;
    tagSlug?: string;
    limit?: number;
  }) => Promise<UnifiedSearchResult>;
}

const firestoreSearchProvider: SearchEngineProvider = {
  async search({ query, categorySlug, tagSlug, limit = 12 }) {
    const [allBlogs, allCategories, allTags, allFaqs] = await Promise.all([
      getAllPublishedBlogs(),
      getPublicCategories(),
      getPublicTags(),
      getPublicFaqsAndGlossary(),
    ]);

    const q = query.trim().toLowerCase();

    let articles = allBlogs;
    if (categorySlug) {
      articles = articles.filter((b) => b.categorySlug === categorySlug);
    }
    if (tagSlug) {
      articles = articles.filter(
        (b) =>
          b.tagIds.includes(tagSlug) ||
          b.tags.some((t) => t.toLowerCase().replace(/\s+/g, "-") === tagSlug)
      );
    }

    if (q) {
      articles = articles.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          (b.titleHi || "").toLowerCase().includes(q) ||
          b.excerpt.toLowerCase().includes(q) ||
          b.categoryName.toLowerCase().includes(q) ||
          b.tags.some((t) => t.toLowerCase().includes(q)) ||
          b.searchKeywords.some((k) => k.includes(q))
      );
    }

    const matchedCategories = q
      ? allCategories.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q)
        )
      : allCategories.slice(0, 6);

    const matchedTags = q
      ? allTags.filter((t) => t.name.toLowerCase().includes(q))
      : allTags.slice(0, 10);

    const matchedFaqs = q
      ? allFaqs.filter(
          (f) =>
            f.question.toLowerCase().includes(q) ||
            f.answer.toLowerCase().includes(q) ||
            (f.term || "").toLowerCase().includes(q)
        )
      : [];

    return {
      articles: articles.slice(0, limit),
      categories: matchedCategories.slice(0, 6),
      tags: matchedTags.slice(0, 10),
      faqs: matchedFaqs.slice(0, 6),
      totalArticles: articles.length,
    };
  },
};

export async function runUnifiedSearch(params: {
  query: string;
  categorySlug?: string;
  tagSlug?: string;
  limit?: number;
}): Promise<UnifiedSearchResult> {
  return firestoreSearchProvider.search(params);
}
