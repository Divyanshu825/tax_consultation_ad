import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { notificationSchema } from "@/lib/validations/schemas";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { PlatformNotification } from "@/types/database";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  const ref = db.collection("notifications").doc(id);
  const snap = await ref.get();
  if (!snap.exists) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const existing = snap.data() as PlatformNotification;

  const body = await request.json();
  const parsed = notificationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const now = new Date().toISOString();
  const updated: PlatformNotification = {
    ...existing,
    ...parsed.data,
    publishedAt:
      parsed.data.status === "published" ? existing.publishedAt || now : existing.publishedAt,
    updatedAt: now,
  };

  await ref.set(updated);
  revalidatePublicTags([CACHE_TAGS.notifications], ["/", "/notifications"]);
  return NextResponse.json({ notification: updated });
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
  await db.collection("notifications").doc(id).delete();
  revalidatePublicTags([CACHE_TAGS.notifications], ["/", "/notifications"]);
  return NextResponse.json({ ok: true });
}
