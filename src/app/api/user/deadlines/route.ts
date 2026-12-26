import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";

export async function POST(request: Request) {
  const auth = await requireApiSession("user");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const body = (await request.json()) as { deadlineId?: string };
    const deadlineId = body.deadlineId?.trim();
    if (!deadlineId) {
      return NextResponse.json({ error: "deadlineId is required" }, { status: 400 });
    }

    const current = auth.session.user.savedDeadlines || [];
    const exists = current.includes(deadlineId);
    const next = exists
      ? current.filter((id) => id !== deadlineId)
      : [...current, deadlineId];

    await db.collection("users").doc(auth.session.uid).update({
      savedDeadlines: next,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ saved: !exists, savedDeadlines: next });
  } catch {
    return NextResponse.json({ error: "Failed to update saved deadlines" }, { status: 500 });
  }
}
