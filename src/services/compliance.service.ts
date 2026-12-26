import { cacheLife, cacheTag } from "next/cache";
import { isFirebaseAdminConfigured } from "@/config/env";
import { getAdminDb } from "@/lib/firebase/admin";
import { CACHE_TAGS } from "@/services/revalidate";
import type {
  DownloadResource,
  FaqEntry,
  PlatformNotification,
  TaxCalendarEvent,
} from "@/types/database";

export async function getPublicNotifications(): Promise<PlatformNotification[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.notifications);

  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminDb();
  if (!db) return [];

  const snap = await db.collection("notifications").get();
  const nowIso = new Date().toISOString();
  return snap.docs
    .map((d) => d.data() as PlatformNotification)
    .filter((n) => n.status === "published" && (!n.expiresAt || n.expiresAt > nowIso))
    .sort((a, b) =>
      (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt)
    );
}

export async function getPublicTaxCalendar(): Promise<TaxCalendarEvent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.calendar);

  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminDb();
  if (!db) return [];

  const snap = await db.collection("taxCalendar").get();
  return snap.docs
    .map((d) => d.data() as TaxCalendarEvent)
    .filter((e) => e.published)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export async function getPublicResources(): Promise<DownloadResource[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.resources);

  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminDb();
  if (!db) return [];

  const snap = await db.collection("resources").get();
  return snap.docs
    .map((d) => d.data() as DownloadResource)
    .filter((r) => r.published)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPublicFaqsAndGlossary(): Promise<FaqEntry[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.faqs);

  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminDb();
  if (!db) return [];

  const snap = await db.collection("faqs").get();
  return snap.docs
    .map((d) => d.data() as FaqEntry)
    .filter((f) => f.published)
    .sort((a, b) => a.order - b.order);
}

// Admin live queries
export async function getAdminNotifications(): Promise<PlatformNotification[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("notifications").get();
  return snap.docs
    .map((d) => d.data() as PlatformNotification)
    .sort((a, b) =>
      String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
    );
}

export async function getAdminTaxCalendar(): Promise<TaxCalendarEvent[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("taxCalendar").get();
  return snap.docs
    .map((d) => d.data() as TaxCalendarEvent)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export async function getAdminResources(): Promise<DownloadResource[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("resources").get();
  return snap.docs
    .map((d) => d.data() as DownloadResource)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAdminFaqs(): Promise<FaqEntry[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("faqs").get();
  return snap.docs
    .map((d) => d.data() as FaqEntry)
    .sort((a, b) => a.order - b.order);
}
