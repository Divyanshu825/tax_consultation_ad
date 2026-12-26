import { getAdminDb } from "@/lib/firebase/admin";
import { DEFAULT_SERVICES } from "@/lib/default-data";
import type { Enquiry, PageContent, Service, Testimonial } from "@/types/database";

function withTimeout<T>(promise: Promise<T>, ms = 3000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Firestore timeout")), ms)
    ),
  ]);
}

export async function getPublishedServices(): Promise<Service[]> {
  const db = getAdminDb();
  if (!db) return DEFAULT_SERVICES;
  try {
    const snap = await withTimeout(
      db
        .collection("services")
        .where("published", "==", true)
        .orderBy("order", "asc")
        .get()
    );

    if (snap.empty) return DEFAULT_SERVICES;
    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Service));
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const db = getAdminDb();
  if (!db) {
    return DEFAULT_SERVICES.find((s) => s.slug === slug) ?? null;
  }
  try {
    const snap = await db
      .collection("services")
      .where("slug", "==", slug)
      .where("published", "==", true)
      .limit(1)
      .get();

    if (snap.empty) {
      return DEFAULT_SERVICES.find((s) => s.slug === slug) ?? null;
    }
    const doc = snap.docs[0];
    return { id: doc.id, ...doc.data() } as Service;
  } catch {
    return DEFAULT_SERVICES.find((s) => s.slug === slug) ?? null;
  }
}

export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db
      .collection("testimonials")
      .where("published", "==", true)
      .where("approved", "==", true)
      .orderBy("createdAt", "desc")
      .limit(12)
      .get();

    return snap.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Testimonial));
  } catch {
    return [];
  }
}

export async function getPageContent(slug: string): Promise<PageContent | null> {
  const db = getAdminDb();
  if (!db) return null;
  try {
    const doc = await db.collection("pages").doc(slug).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as PageContent;
  } catch {
    return null;
  }
}

export async function createEnquiry(
  data: Omit<Enquiry, "id" | "status" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = getAdminDb();
  if (!db) {
    throw new Error("Database is not configured.");
  }
  const now = new Date().toISOString();
  const ref = await db.collection("enquiries").add({
    ...data,
    status: "new",
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}
