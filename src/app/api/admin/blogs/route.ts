import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { buildSearchKeywords, estimateReadingTime, slugify } from "@/lib/utils/format";
import { blogSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { syncBlogToWordPress } from "@/lib/wordpress/wordpress.sync";
import { getAdminBlogs } from "@/services/blog.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { AuthorProfile, Blog, Category } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;

  const blogs = await getAdminBlogs();
  return NextResponse.json({ blogs });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const body = await request.json();
    const parsed = blogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.title) || `article-${Date.now()}`;
    let uniqueSlug = baseSlug;
    const slugConflict = await db
      .collection("blogs")
      .where("slug", "==", uniqueSlug)
      .limit(1)
      .get();
    if (!slugConflict.empty) {
      uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const catDoc = await db.collection("categories").doc(d.categoryId).get();
    const category = catDoc.exists ? (catDoc.data() as Category) : null;
    if (!category) {
      return NextResponse.json({ error: "Selected category not found." }, { status: 400 });
    }

    let authorName = auth.session.user.displayName;
    let authorAvatar = auth.session.user.photoURL || "";
    let authorDesignation = "";
    let authorId = auth.session.uid;

    if (d.authorId) {
      const aDoc = await db.collection("authors").doc(d.authorId).get();
      if (aDoc.exists) {
        const a = aDoc.data() as AuthorProfile;
        authorId = a.id;
        authorName = a.name;
        authorAvatar = a.avatarUrl;
        authorDesignation = a.designation;
      }
    }

    const sanitizedContent = sanitizeRichHtml(d.content);
    const sanitizedContentHi = d.contentHi ? sanitizeRichHtml(d.contentHi) : "";
    const now = new Date().toISOString();
    const docRef = db.collection("blogs").doc();

    const blog: Blog = {
      id: docRef.id,
      title: d.title,
      titleHi: d.titleHi,
      slug: uniqueSlug,
      subtitle: d.subtitle,
      excerpt: d.excerpt,
      excerptHi: d.excerptHi,
      content: sanitizedContent,
      contentHi: sanitizedContentHi,
      keyTakeaways: d.keyTakeaways,
      aiSummary: d.aiSummary,
      coverImage: d.coverImage,
      coverImageAlt: d.coverImageAlt,
      categoryId: category.id,
      categoryName: category.name,
      categorySlug: category.slug,
      tagIds: d.tags.map((t) => slugify(t)),
      tags: d.tags,
      authorId,
      authorName,
      authorAvatar,
      authorDesignation,
      language: d.language,
      financialYear: d.financialYear,
      assessmentYear: d.assessmentYear,
      effectiveDate: d.effectiveDate,
      officialCitations: d.officialCitations,
      readingTimeMinutes: estimateReadingTime(sanitizedContent),
      status: d.status,
      featured: d.featured,
      trending: d.trending,
      views: 0,
      helpfulCount: 0,
      notHelpfulCount: 0,
      seo: {
        seoTitle: d.seo.seoTitle || d.title,
        metaDescription: d.seo.metaDescription || d.excerpt,
        focusKeyword: d.seo.focusKeyword,
        canonicalUrl: d.seo.canonicalUrl,
        ogImage: d.seo.ogImage || d.coverImage,
        noIndex: d.seo.noIndex,
        schemaType: d.seo.schemaType,
      },
      searchKeywords: buildSearchKeywords([
        d.title,
        d.titleHi,
        d.excerpt,
        category.name,
        d.financialYear,
        ...d.tags,
      ]),
      publishedAt: d.status === "published" ? now : d.scheduledFor || null,
      scheduledFor: d.status === "scheduled" ? d.scheduledFor : null,
      createdAt: now,
      updatedAt: now,
    };

    await docRef.set(blog);
    revalidatePublicTags([CACHE_TAGS.blogs], ["/", "/blog", `/blog/${blog.slug}`]);

    await recordAuditLog({
      actorUid: auth.session.uid,
      actorEmail: auth.session.email,
      actorName: auth.session.user.displayName,
      action: "blog.create",
      entityType: "blog",
      entityId: blog.id,
      entityLabel: blog.title,
    });

    if (body.syncToWordPress === true) {
      await syncBlogToWordPress(blog.id, blog).catch((err) =>
        console.error("WordPress create sync failed:", err)
      );
    }

    return NextResponse.json({ blog }, { status: 201 });
  } catch (error) {
    console.error("Create blog error:", error);
    return NextResponse.json({ error: "Failed to create article." }, { status: 500 });
  }
}
