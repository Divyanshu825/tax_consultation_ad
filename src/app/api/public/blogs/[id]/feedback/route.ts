import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { isFirebaseAdminConfigured } from "@/config/env";
import { getServerSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { feedbackSchema } from "@/lib/validations/schemas";
import type { ArticleFeedback } from "@/types/database";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({ key: `fb:${ip}`, limit: 20, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable." }, { status: 503 });

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = feedbackSchema.safeParse({ ...body, blogId: id });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid feedback payload." }, { status: 400 });
    }

    const session = await getServerSession();
    const blogRef = db.collection("blogs").doc(id);

    await db.runTransaction(async (tx) => {
      const blogDoc = await tx.get(blogRef);
      if (!blogDoc.exists) throw new Error("Article not found");

      const fbRef = db.collection("articleFeedback").doc();
      const entry: ArticleFeedback = {
        id: fbRef.id,
        blogId: id,
        uid: session?.uid,
        helpful: parsed.data.helpful,
        comment: parsed.data.comment,
        createdAt: new Date().toISOString(),
      };
      tx.set(fbRef, entry);
      tx.update(blogRef, {
        [parsed.data.helpful ? "helpfulCount" : "notHelpfulCount"]:
          FieldValue.increment(1),
      });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Feedback failed" },
      { status: 400 }
    );
  }
}
