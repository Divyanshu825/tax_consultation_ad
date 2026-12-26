import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { authorSchema } from "@/lib/validations/schemas";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { AuthorProfile } from "@/types/database";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  const ref = db.collection("authors").doc(id);
  const snap = await ref.get();
  if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const existing = snap.data() as AuthorProfile;

  const body = await request.json();
  const parsed = authorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const updated: AuthorProfile = {
    ...existing,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };

  await ref.set(updated);
  revalidatePublicTags([CACHE_TAGS.authors], ["/", "/experts", "/book-consultation"]);
  return NextResponse.json({ author: updated });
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
  await db.collection("authors").doc(id).delete();
  revalidatePublicTags([CACHE_TAGS.authors], ["/", "/experts", "/book-consultation"]);
  return NextResponse.json({ ok: true });
}
