import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { resourceSchema } from "@/lib/validations/schemas";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { DownloadResource } from "@/types/database";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  const ref = db.collection("resources").doc(id);
  const snap = await ref.get();
  if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const existing = snap.data() as DownloadResource;

  const body = await request.json();
  const parsed = resourceSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const updated: DownloadResource = {
    ...existing,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  await ref.set(updated);
  revalidatePublicTags([CACHE_TAGS.resources], ["/", "/resources"]);
  return NextResponse.json({ resource: updated });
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
  await db.collection("resources").doc(id).delete();
  revalidatePublicTags([CACHE_TAGS.resources], ["/", "/resources"]);
  return NextResponse.json({ ok: true });
}
