import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { isFirebaseAdminConfigured } from "@/config/env";
import { getAdminDb } from "@/lib/firebase/admin";
import type { DownloadResource } from "@/types/database";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const { id } = await context.params;
    const ref = db.collection("resources").doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }
    const resource = snap.data() as DownloadResource;
    if (!resource.published || !resource.fileUrl) {
      return NextResponse.json(
        { error: "Resource file is currently unavailable." },
        { status: 404 }
      );
    }

    await ref.update({ downloads: FieldValue.increment(1) });
    return NextResponse.json({ ok: true, fileUrl: resource.fileUrl });
  } catch {
    return NextResponse.json({ error: "Download tracking failed" }, { status: 500 });
  }
}
