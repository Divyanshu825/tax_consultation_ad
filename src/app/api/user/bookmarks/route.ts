import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { getUserBookmarks } from "@/services/user-data.service";
import type { Blog, Bookmark } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("user");
  if ("error" in auth) return auth.error;

  const bookmarks = await getUserBookmarks(auth.session.uid);
  return NextResponse.json({ bookmarks });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("user");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const body = (await request.json()) as { blogId?: string };
    const blogId = body.blogId?.trim();
    if (!blogId) {
      return NextResponse.json({ error: "blogId is required" }, { status: 400 });
    }

    const docId = `${auth.session.uid}_${blogId}`;
    const ref = db.collection("bookmarks").doc(docId);
    const snap = await ref.get();

    if (snap.exists) {
      await ref.delete();
      return NextResponse.json({ bookmarked: false });
    }

    const blogSnap = await db.collection("blogs").doc(blogId).get();
    if (!blogSnap.exists) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    const blog = blogSnap.data() as Blog;

    const bookmark: Bookmark = {
      id: docId,
      uid: auth.session.uid,
      blogId,
      blogSlug: blog.slug,
      blogTitle: blog.title,
      categoryName: blog.categoryName,
      coverImage: blog.coverImage,
      createdAt: new Date().toISOString(),
    };

    await ref.set(bookmark);
    return NextResponse.json({ bookmarked: true, bookmark });
  } catch {
    return NextResponse.json({ error: "Failed to toggle bookmark" }, { status: 500 });
  }
}
