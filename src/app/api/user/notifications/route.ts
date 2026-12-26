import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";

export async function POST(request: Request) {
  const auth = await requireApiSession("user");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const body = (await request.json()) as { notificationId?: string };
    const notificationId = body.notificationId?.trim();
    if (!notificationId) {
      return NextResponse.json({ error: "notificationId is required" }, { status: 400 });
    }

    const current = auth.session.user.readNotificationIds || [];
    if (!current.includes(notificationId)) {
      const next = [...current, notificationId];
      await db.collection("users").doc(auth.session.uid).update({
        readNotificationIds: next,
        updatedAt: new Date().toISOString(),
      });
      return NextResponse.json({ ok: true, readNotificationIds: next });
    }

    return NextResponse.json({ ok: true, readNotificationIds: current });
  } catch {
    return NextResponse.json({ error: "Failed to mark notification read" }, { status: 500 });
  }
}
