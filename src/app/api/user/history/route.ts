import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { getUserReadingHistory } from "@/services/user-data.service";
import type { Blog, ReadingHistoryItem } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("user");
  if ("error" in auth) return auth.error;

  const history = await getUserReadingHistory(auth.session.uid);
  return NextResponse.json({ history });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("user");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const body = (await request.json()) as {
      blogId?: string;
      progressPercent?: number;
    };
    const blogId = body.blogId?.trim();
    if (!blogId) {
      return NextResponse.json({ error: "blogId is required" }, { status: 400 });
    }

    const blogSnap = await db.collection("blogs").doc(blogId).get();
    if (!blogSnap.exists) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    const blog = blogSnap.data() as Blog;

    const docId = `${auth.session.uid}_${blogId}`;
    const item: ReadingHistoryItem = {
      id: docId,
      uid: auth.session.uid,
      blogId,
      blogSlug: blog.slug,
      blogTitle: blog.title,
      categoryName: blog.categoryName,
      progressPercent: Math.min(100, Math.max(0, Number(body.progressPercent) || 25)),
      lastReadAt: new Date().toISOString(),
    };

    await db.collection("readingHistory").doc(docId).set(item, { merge: true });
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json({ error: "Failed to record reading history" }, { status: 500 });
  }
}
