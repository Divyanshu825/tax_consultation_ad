import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { getAdminSubscribers } from "@/services/analytics.service";

export async function GET() {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;
  const subscribers = await getAdminSubscribers();
  return NextResponse.json({ subscribers });
}

export async function DELETE(request: Request) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await db.collection("newsletterSubscribers").doc(id).delete();
  return NextResponse.json({ ok: true });
}
