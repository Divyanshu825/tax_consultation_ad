import { getAdminDb } from "@/lib/firebase/admin";
import type {
  AiConversation,
  Bookmark,
  ReadingHistoryItem,
} from "@/types/database";

export async function getUserBookmarks(uid: string): Promise<Bookmark[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db
    .collection("bookmarks")
    .where("uid", "==", uid)
    .get();
  return snap.docs
    .map((d) => d.data() as Bookmark)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getUserReadingHistory(
  uid: string
): Promise<ReadingHistoryItem[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db
    .collection("readingHistory")
    .where("uid", "==", uid)
    .get();
  return snap.docs
    .map((d) => d.data() as ReadingHistoryItem)
    .sort((a, b) => b.lastReadAt.localeCompare(a.lastReadAt))
    .slice(0, 40);
}

export async function getUserConversations(uid: string): Promise<AiConversation[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db
    .collection("conversations")
    .where("uid", "==", uid)
    .get();
  return snap.docs
    .map((d) => d.data() as AiConversation)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 20);
}
