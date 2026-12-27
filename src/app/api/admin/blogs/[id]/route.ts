import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { buildSearchKeywords, estimateReadingTime, slugify } from "@/lib/utils/format";
import { blogSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { syncBlogToWordPress } from "@/lib/wordpress/wordpress.sync";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { AuthorProfile, Blog, Category } from "@/types/database";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  const doc = await db.collection("blogs").doc(id).get();
  if (!doc.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ blog: doc.data() as Blog });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const { id } = await context.params;
    const ref = db.collection("blogs").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const existing = snap.data() as Blog;

    const body = await request.json();

    // Quick toggle support
    if (
      typeof body.title === "undefined" &&
      (typeof body.featured === "boolean" ||
        typeof body.trending === "boolean" ||
        typeof body.status === "string")
    ) {
      const now = new Date().toISOString();
      const patch: Partial<Blog> = { updatedAt: now };
      if (typeof body.featured === "boolean") patch.featured = body.featured;
      if (typeof body.trending === "boolean") patch.trending = body.trending;
      if (["draft", "published", "scheduled", "archived"].includes(body.status)) {
        patch.status = body.status;
        if (body.status === "published" && !existing.publishedAt) {
          patch.publishedAt = now;
        }
      }
      await ref.update(patch);
      if (existing.contentSource === "wordpress" || existing.wpPostId) {
        await syncBlogToWordPress(id, { ...existing, ...patch }).catch((err) =>
          console.error("WordPress quick-toggle sync failed:", err)
        );
      }
      revalidatePublicTags([CACHE_TAGS.blogs], ["/", "/blog", `/blog/${existing.slug}`]);
      return NextResponse.json({ blog: { ...existing, ...patch } });
    }

    const parsed = blogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const nextSlug = slugify(d.slug || d.title) || existing.slug;
    if (nextSlug !== existing.slug) {
      const conflict = await db
        .collection("blogs")
        .where("slug", "==", nextSlug)
        .limit(1)
        .get();
      if (!conflict.empty && conflict.docs[0].id !== id) {
        return NextResponse.json({ error: "Slug already in use." }, { status: 409 });
      }
    }

    const catDoc = await db.collection("categories").doc(d.categoryId).get();
    const category = catDoc.exists ? (catDoc.data() as Category) : null;
    if (!category) {
      return NextResponse.json({ error: "Selected category not found." }, { status: 400 });
    }

    let authorId = existing.authorId;
    let authorName = existing.authorName;
    let authorAvatar = existing.authorAvatar;
    let authorDesignation = existing.authorDesignation;

    if (d.authorId && d.authorId !== existing.authorId) {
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

    const updated: Blog = {
      ...existing,
      title: d.title,
      titleHi: d.titleHi,
      slug: nextSlug,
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
      publishedAt:
        d.status === "published"
          ? existing.publishedAt || now
          : d.status === "scheduled"
          ? d.scheduledFor
          : existing.publishedAt,
      scheduledFor: d.status === "scheduled" ? d.scheduledFor : null,
      updatedAt: now,
    };

    await ref.set(updated);
    if (
      body.syncToWordPress === true ||
      (body.syncToWordPress !== false &&
        (existing.contentSource === "wordpress" || existing.wpPostId))
    ) {
      await syncBlogToWordPress(id, updated).catch((err) =>
        console.error("WordPress update sync failed:", err)
      );
    }
    revalidatePublicTags(
      [CACHE_TAGS.blogs],
      ["/", "/blog", `/blog/${existing.slug}`, `/blog/${updated.slug}`]
    );

    await recordAuditLog({
      actorUid: auth.session.uid,
      actorEmail: auth.session.email,
      actorName: auth.session.user.displayName,
      action: "blog.update",
      entityType: "blog",
      entityId: id,
      entityLabel: updated.title,
    });

    return NextResponse.json({ blog: updated });
  } catch (error) {
    console.error("Update blog error:", error);
    return NextResponse.json({ error: "Failed to update article." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  const ref = db.collection("blogs").doc(id);
  const snap = await ref.get();
  if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const existing = snap.data() as Blog;

  await ref.delete();
  revalidatePublicTags([CACHE_TAGS.blogs], ["/", "/blog", `/blog/${existing.slug}`]);

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorEmail: auth.session.email,
    actorName: auth.session.user.displayName,
    action: "blog.delete",
    entityType: "blog",
    entityId: id,
    entityLabel: existing.title,
  });

  return NextResponse.json({ ok: true });
}
