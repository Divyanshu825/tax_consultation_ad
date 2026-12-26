import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { isFirebaseAdminConfigured } from "@/config/env";
import { getAdminDb } from "@/lib/firebase/admin";
import { incrementDailyAnalytics } from "@/services/analytics.service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isFirebaseAdminConfigured()) return NextResponse.json({ ok: false });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ ok: false });

  try {
    const { id } = await context.params;
    const ref = db.collection("blogs").doc(id);
    const snap = await ref.get();
    if (!snap.exists || snap.data()?.status !== "published") {
      return NextResponse.json({ ok: false }, { status: 404 });
    }
    await ref.update({ views: FieldValue.increment(1) });
    await incrementDailyAnalytics("articleViews");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
