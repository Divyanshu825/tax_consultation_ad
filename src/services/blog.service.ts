import { cacheLife, cacheTag } from "next/cache";
import { isFirebaseAdminConfigured } from "@/config/env";
import { getAdminDb } from "@/lib/firebase/admin";
import { CACHE_TAGS } from "@/services/revalidate";
import { getDefaultCategories } from "@/services/settings.service";
import type { AuthorProfile, Blog, Category, Tag } from "@/types/database";

function isLivePublished(blog: Blog, nowIso: string): boolean {
  if (blog.status === "published") return true;
  if (blog.status === "scheduled" && blog.scheduledFor && blog.scheduledFor <= nowIso) {
    return true;
  }
  return false;
}

export async function getPublicCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.categories);

  if (!isFirebaseAdminConfigured()) return getDefaultCategories();
  const db = getAdminDb();
  if (!db) return getDefaultCategories();

  const snap = await db.collection("categories").get();
  if (snap.empty) return getDefaultCategories();

  return snap.docs
    .map((d) => d.data() as Category)
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order);
}

export async function getPublicTags(): Promise<Tag[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.tags);

  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminDb();
  if (!db) return [];

  const snap = await db.collection("tags").get();
  return snap.docs
    .map((d) => d.data() as Tag)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getPublicAuthors(): Promise<AuthorProfile[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.authors);

  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminDb();
  if (!db) return [];

  const snap = await db.collection("authors").get();
  return snap.docs
    .map((d) => d.data() as AuthorProfile)
    .filter((a) => a.active)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}

export async function getAllPublishedBlogs(): Promise<Blog[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.blogs);

  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminDb();
  if (!db) return [];

  const snap = await db.collection("blogs").get();
  const nowIso = new Date().toISOString();
  return snap.docs
    .map((d) => d.data() as Blog)
    .filter((b) => isLivePublished(b, nowIso))
    .sort((a, b) =>
      (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt)
    );
}

export async function getPublishedBlogBySlug(slug: string): Promise<Blog | null> {
  const blogs = await getAllPublishedBlogs();
  return blogs.find((b) => b.slug === slug) ?? null;
}

export async function queryPublishedBlogs(options: {
  categorySlug?: string;
  tagSlug?: string;
  query?: string;
  language?: "all" | "en" | "hi";
  sort?: "latest" | "popular" | "views";
  page?: number;
  limit?: number;
}): Promise<{ items: Blog[]; total: number; page: number; totalPages: number }> {
  let blogs = await getAllPublishedBlogs();

  if (options.categorySlug) {
    blogs = blogs.filter((b) => b.categorySlug === options.categorySlug);
  }
  if (options.tagSlug) {
    const slug = options.tagSlug.toLowerCase();
    blogs = blogs.filter(
      (b) =>
        b.tagIds.includes(slug) ||
        b.tags.some((t) => t.toLowerCase().replace(/\s+/g, "-") === slug || t.toLowerCase() === slug)
    );
  }
  if (options.language && options.language !== "all") {
    blogs = blogs.filter(
      (b) => b.language === options.language || b.language === "bilingual"
    );
  }
  if (options.query) {
    const q = options.query.toLowerCase().trim();
    if (q) {
      blogs = blogs.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          (b.titleHi || "").toLowerCase().includes(q) ||
          b.excerpt.toLowerCase().includes(q) ||
          b.categoryName.toLowerCase().includes(q) ||
          b.tags.some((t) => t.toLowerCase().includes(q)) ||
          b.financialYear.toLowerCase().includes(q)
      );
    }
  }

  if (options.sort === "popular" || options.sort === "views") {
    blogs = [...blogs].sort((a, b) => {
      const scoreA = (a.views || 0) + (a.helpfulCount || 0) * 5;
      const scoreB = (b.views || 0) + (b.helpfulCount || 0) * 5;
      return options.sort === "views" ? (b.views || 0) - (a.views || 0) : scoreB - scoreA;
    });
  }

  const limit = Math.max(1, Math.min(50, options.limit ?? 9));
  const total = blogs.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, options.page ?? 1));
  const start = (page - 1) * limit;

  return {
    items: blogs.slice(start, start + limit),
    total,
    page,
    totalPages,
  };
}

// Admin live queries
export async function getAdminBlogs(): Promise<Blog[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("blogs").get();
  return snap.docs
    .map((d) => d.data() as Blog)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getAdminBlogById(id: string): Promise<Blog | null> {
  const db = getAdminDb();
  if (!db) return null;
  const doc = await db.collection("blogs").doc(id).get();
  return doc.exists ? (doc.data() as Blog) : null;
}

export async function getAdminCategories(): Promise<Category[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("categories").get();
  return snap.docs
    .map((d) => d.data() as Category)
    .sort((a, b) => a.order - b.order);
}

export async function getAdminTags(): Promise<Tag[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("tags").get();
  return snap.docs
    .map((d) => d.data() as Tag)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getAdminAuthors(): Promise<AuthorProfile[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("authors").get();
  return snap.docs
    .map((d) => d.data() as AuthorProfile)
    .sort((a, b) => a.name.localeCompare(b.name));
}
