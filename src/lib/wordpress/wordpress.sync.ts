import { getAdminDb } from "@/lib/firebase/admin";
import type { Blog, WordPressSyncLog } from "@/types/database";
import { wordpressClient } from "./wordpress.client";
import {
  computeWpContentHash,
  mapBlogToWpPayload,
  mapWpPostToBlog,
} from "./wordpress.mapper";
import type { WordPressPost } from "./wordpress.types";

async function recordSyncLog(
  log: Omit<WordPressSyncLog, "id" | "createdAt">
): Promise<void> {
  const db = getAdminDb();
  if (!db) return;
  await db.collection("wpSyncLogs").add({
    ...log,
    createdAt: new Date().toISOString(),
  });
}

export async function syncFromWordPressPost(
  post: WordPressPost,
  eventId = `wp-${post.id}-${Date.now()}`
): Promise<{ action: "created" | "updated" | "skipped"; blogId: string }> {
  const db = getAdminDb();
  if (!db) {
    throw new Error("Firebase Admin SDK is not configured.");
  }

  const existingSnap = await db
    .collection("blogs")
    .where("wpPostId", "==", post.id)
    .limit(1)
    .get();

  const mapped = mapWpPostToBlog(post);

  if (!existingSnap.empty) {
    const doc = existingSnap.docs[0];
    const existing = doc.data() as Blog;

    // Loop prevention: if content hash is identical, skip unnecessary write
    if (existing.wpContentHash && existing.wpContentHash === mapped.wpContentHash) {
      return { action: "skipped", blogId: doc.id };
    }

    await doc.ref.update({
      ...mapped,
      id: doc.id,
      views: existing.views ?? 0,
      helpfulCount: existing.helpfulCount ?? 0,
      notHelpfulCount: existing.notHelpfulCount ?? 0,
    });

    await recordSyncLog({
      eventId,
      wpPostId: post.id,
      blogId: doc.id,
      operation: "update",
      direction: "wp_to_tpc",
      previousStatus: existing.status,
      currentStatus: mapped.status,
      success: true,
      retryCount: 0,
    });

    return { action: "updated", blogId: doc.id };
  }

  // Create new Firestore document with deterministic ID to prevent duplicates
  const docId = `wp-${post.id}`;
  await db.collection("blogs").doc(docId).set({
    ...mapped,
    id: docId,
  });

  await recordSyncLog({
    eventId,
    wpPostId: post.id,
    blogId: docId,
    operation: "create",
    direction: "wp_to_tpc",
    currentStatus: mapped.status,
    success: true,
    retryCount: 0,
  });

  return { action: "created", blogId: docId };
}

export async function syncBlogToWordPress(
  blogId: string,
  blog: Partial<Blog>
): Promise<{ wpPostId: number; wpSourceUrl: string }> {
  const db = getAdminDb();
  if (!db) {
    throw new Error("Firebase Admin SDK is not configured.");
  }

  const payload = mapBlogToWpPayload(blog);
  if (blog.coverImage) {
    const mediaId = await wordpressClient
      .uploadMediaFromUrl(blog.coverImage)
      .catch(() => null);
    if (mediaId) {
      payload.featured_media = mediaId;
    }
  }
  let wpPost: WordPressPost;

  if (blog.wpPostId) {
    wpPost = await wordpressClient.updatePost(blog.wpPostId, payload);
  } else {
    wpPost = await wordpressClient.createPost(payload);
  }

  const now = new Date().toISOString();
  const hash = computeWpContentHash({
    title: blog.title || "",
    content: blog.content || "",
    excerpt: blog.excerpt || "",
    status: blog.status || "draft",
    slug: blog.slug || wpPost.slug,
  });

  await db.collection("blogs").doc(blogId).update({
    contentSource: "wordpress",
    wpPostId: wpPost.id,
    wpSourceUrl: wpPost.link,
    wpLastSyncedAt: now,
    wpSyncStatus: "synced",
    wpContentHash: hash,
  });

  await recordSyncLog({
    eventId: `tpc-${blogId}-${Date.now()}`,
    wpPostId: wpPost.id,
    blogId,
    operation: blog.wpPostId ? "update" : "create",
    direction: "tpc_to_wp",
    currentStatus: blog.status,
    success: true,
    retryCount: 0,
  });

  return { wpPostId: wpPost.id, wpSourceUrl: wpPost.link };
}

export async function importAllFromWordPress(): Promise<{
  total: number;
  created: number;
  updated: number;
  skipped: number;
  failed: number;
}> {
  const posts = await wordpressClient.listPosts(1, 50);
  const summary = {
    total: posts.length,
    created: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
  };

  for (const post of posts) {
    try {
      const res = await syncFromWordPressPost(post, `import-${post.id}-${Date.now()}`);
      summary[res.action]++;
    } catch (err) {
      summary.failed++;
      await recordSyncLog({
        eventId: `import-err-${post.id}-${Date.now()}`,
        wpPostId: post.id,
        operation: "import",
        direction: "wp_to_tpc",
        success: false,
        errorMessage: err instanceof Error ? err.message : "Import failed",
        retryCount: 0,
      });
    }
  }

  return summary;
}

export async function pushAllNativeBlogsToWordPress(): Promise<{
  total: number;
  pushed: number;
  failed: number;
}> {
  const db = getAdminDb();
  if (!db) throw new Error("Firebase Admin SDK is not configured.");

  const snap = await db.collection("blogs").get();
  const nativeDocs = snap.docs.filter((d) => !(d.data() as Blog).wpPostId);
  const summary = { total: nativeDocs.length, pushed: 0, failed: 0 };

  for (const doc of nativeDocs) {
    try {
      await syncBlogToWordPress(doc.id, doc.data() as Blog);
      summary.pushed++;
    } catch (err) {
      summary.failed++;
      await recordSyncLog({
        eventId: `push-err-${doc.id}-${Date.now()}`,
        wpPostId: 0,
        blogId: doc.id,
        operation: "create",
        direction: "tpc_to_wp",
        success: false,
        errorMessage: err instanceof Error ? err.message : "Push failed",
        retryCount: 0,
      });
    }
  }

  return summary;
}

export async function getWpSyncLogs(limit = 30): Promise<WordPressSyncLog[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db
    .collection("wpSyncLogs")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get()
    .catch(() => null);

  if (!snap) return [];
  return snap.docs.map(
    (d) => ({ id: d.id, ...d.data() } as WordPressSyncLog)
  );
}
