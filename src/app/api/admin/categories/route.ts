import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { slugify } from "@/lib/utils/format";
import { categorySchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { getAdminCategories } from "@/services/blog.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { Category } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;
  const categories = await getAdminCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const slug = slugify(d.slug || d.name);
    if (!slug) return NextResponse.json({ error: "Invalid slug" }, { status: 400 });

    const existing = await db.collection("categories").doc(slug).get();
    if (existing.exists) {
      return NextResponse.json({ error: "Category already exists" }, { status: 409 });
    }

    const now = new Date().toISOString();
    const category: Category = {
      id: slug,
      ...d,
      slug,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection("categories").doc(slug).set(category);
    revalidatePublicTags([CACHE_TAGS.categories], ["/", "/blog", `/category/${slug}`]);

    await recordAuditLog({
      actorUid: auth.session.uid,
      actorEmail: auth.session.email,
      actorName: auth.session.user.displayName,
      action: "category.create",
      entityType: "category",
      entityId: slug,
      entityLabel: category.name,
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
