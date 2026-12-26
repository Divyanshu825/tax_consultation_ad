import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { slugify } from "@/lib/utils/format";
import { categorySchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { Category } from "@/types/database";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const { id } = await context.params;
    const ref = db.collection("categories").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const existing = snap.data() as Category;

    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const updated: Category = {
      ...existing,
      ...parsed.data,
      slug: slugify(parsed.data.slug || parsed.data.name) || existing.slug,
      updatedAt: new Date().toISOString(),
    };

    await ref.set(updated);
    revalidatePublicTags([CACHE_TAGS.categories], ["/", "/blog", `/category/${updated.slug}`]);

    await recordAuditLog({
      actorUid: auth.session.uid,
      actorEmail: auth.session.email,
      actorName: auth.session.user.displayName,
      action: "category.update",
      entityType: "category",
      entityId: id,
      entityLabel: updated.name,
    });

    return NextResponse.json({ category: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  const linked = await db.collection("blogs").where("categoryId", "==", id).limit(1).get();
  if (!linked.empty) {
    return NextResponse.json(
      { error: "Cannot delete category with assigned articles." },
      { status: 409 }
    );
  }

  await db.collection("categories").doc(id).delete();
  revalidatePublicTags([CACHE_TAGS.categories], ["/", "/blog"]);
  return NextResponse.json({ ok: true });
}
