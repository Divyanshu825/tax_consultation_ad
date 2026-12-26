import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { notificationSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { getAdminNotifications } from "@/services/compliance.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { PlatformNotification } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;
  const notifications = await getAdminNotifications();
  return NextResponse.json({ notifications });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = notificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const ref = db.collection("notifications").doc();
  const notification: PlatformNotification = {
    id: ref.id,
    ...parsed.data,
    publishedAt: parsed.data.status === "published" ? now : null,
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(notification);
  revalidatePublicTags([CACHE_TAGS.notifications], ["/", "/notifications"]);

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorEmail: auth.session.email,
    actorName: auth.session.user.displayName,
    action: "notification.create",
    entityType: "notification",
    entityId: notification.id,
    entityLabel: notification.title,
  });

  return NextResponse.json({ notification }, { status: 201 });
}
