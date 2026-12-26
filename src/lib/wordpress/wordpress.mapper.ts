import { createHash } from "crypto";
import type { Blog, BlogStatus } from "@/types/database";
import type { WordPressPost, WordPressUpsertPayload } from "./wordpress.types";

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function computeWpContentHash(input: {
  title: string;
  content: string;
  excerpt: string;
  status: string;
  slug: string;
}): string {
  const normalized = JSON.stringify({
    title: input.title.trim(),
    content: input.content.trim(),
    excerpt: input.excerpt.trim(),
    status: input.status,
    slug: input.slug.trim(),
  });
  return createHash("sha256").update(normalized).digest("hex");
}

export function mapWpStatusToBlogStatus(
  wpStatus: WordPressPost["status"]
): BlogStatus {
  switch (wpStatus) {
    case "publish":
      return "published";
    case "future":
      return "scheduled";
    case "trash":
      return "archived";
    default:
      return "draft";
  }
}

export function mapBlogStatusToWpStatus(
  status: BlogStatus
): WordPressUpsertPayload["status"] {
  switch (status) {
    case "published":
      return "publish";
    case "scheduled":
      return "future";
    default:
      return "draft";
  }
}

export function mapWpPostToBlog(
  post: WordPressPost,
  existingBlogId?: string
): Omit<Blog, "id"> & { id?: string } {
  const title = stripHtml(post.title?.rendered || "Untitled");
  const excerpt = stripHtml(post.excerpt?.rendered || "");
  const content = post.content?.rendered || "";
  const status = mapWpStatusToBlogStatus(post.status);
  const categoryName = post.category_names?.[0] || "General";
  const categorySlug = categoryName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const wordCount = stripHtml(content).split(/\s+/).filter(Boolean).length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const now = new Date().toISOString();
  const hash = computeWpContentHash({
    title,
    content,
    excerpt,
    status,
    slug: post.slug,
  });

  return {
    ...(existingBlogId ? { id: existingBlogId } : {}),
    title,
    slug: post.slug,
    subtitle: "",
    excerpt,
    content,
    keyTakeaways: [],
    coverImage: post.featured_media_url || "",
    coverImageAlt: title,
    categoryId: `cat-${categorySlug}`,
    categoryName,
    categorySlug,
    tagIds: [],
    tags: post.tag_names || [],
    authorId: `wp-author-${post.author || 1}`,
    authorName: post.author_name || "WordPress Editorial",
    language: "en",
    financialYear: "",
    assessmentYear: "",
    effectiveDate: post.date?.slice(0, 10) || now.slice(0, 10),
    officialCitations: [],
    readingTimeMinutes,
    status,
    featured: false,
    trending: false,
    views: 0,
    helpfulCount: 0,
    notHelpfulCount: 0,
    seo: {
      seoTitle: post.meta?._yoast_wpseo_title || title,
      metaDescription: post.meta?._yoast_wpseo_metadesc || excerpt,
      focusKeyword: "",
      canonicalUrl: `/blogs/${post.slug}`,
      ogImage: post.featured_media_url || "",
      noIndex: false,
      schemaType: "Article",
    },
    searchKeywords: [categoryName.toLowerCase(), ...(post.tag_names || [])],
    publishedAt: status === "published" ? post.date || now : null,
    scheduledFor: status === "scheduled" ? post.date || null : null,
    createdAt: post.date || now,
    updatedAt: post.modified || now,
    contentSource: "wordpress",
    wpPostId: post.id,
    wpSourceUrl: post.link,
    wpLastSyncedAt: now,
    wpSyncStatus: "synced",
    wpContentHash: hash,
  };
}

export function mapBlogToWpPayload(blog: Partial<Blog>): WordPressUpsertPayload {
  return {
    title: blog.title || "Untitled",
    slug: blog.slug,
    content: blog.content || "",
    excerpt: blog.excerpt || "",
    status: mapBlogStatusToWpStatus(blog.status || "draft"),
    date: blog.scheduledFor || blog.publishedAt || undefined,
  };
}
