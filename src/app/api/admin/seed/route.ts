import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import {
  DEFAULT_BLOGS,
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_SERVICES,
  DEFAULT_TESTIMONIALS,
} from "@/lib/default-data";

export async function POST() {
  const db = getAdminDb();
  if (!db) {
    return NextResponse.json(
      {
        error:
          "Firebase Admin SDK is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const now = new Date().toISOString();
    const summary = {
      categories: 0,
      services: 0,
      blogs: 0,
      testimonials: 0,
      faqs: 0,
    };

    const batch = db.batch();

    for (const cat of DEFAULT_CATEGORIES) {
      const ref = db.collection("categories").doc(cat.id);
      const snap = await ref.get();
      if (!snap.exists) {
        batch.set(ref, { ...cat, createdAt: now, updatedAt: now });
        summary.categories++;
      }
    }

    for (const svc of DEFAULT_SERVICES) {
      const ref = db.collection("services").doc(svc.id);
      const snap = await ref.get();
      if (!snap.exists) {
        batch.set(ref, { ...svc, createdAt: now, updatedAt: now });
        summary.services++;
      }
    }

    for (const blog of DEFAULT_BLOGS) {
      const ref = db.collection("blogs").doc(blog.id);
      const snap = await ref.get();
      if (!snap.exists) {
        batch.set(ref, blog);
        summary.blogs++;
      }
    }

    for (const t of DEFAULT_TESTIMONIALS) {
      const ref = db.collection("testimonials").doc(t.id);
      const snap = await ref.get();
      if (!snap.exists) {
        batch.set(ref, t);
        summary.testimonials++;
      }
    }

    for (const faq of DEFAULT_FAQS) {
      const ref = db.collection("faqs").doc(faq.id);
      const snap = await ref.get();
      if (!snap.exists) {
        batch.set(ref, { ...faq, createdAt: now, updatedAt: now });
        summary.faqs++;
      }
    }

    await batch.commit();

    return NextResponse.json({
      ok: true,
      message: "Idempotent seed completed.",
      inserted: summary,
    });
  } catch (err) {
    console.error("Seed error:", err);
    return NextResponse.json(
      { error: "Failed to seed Firestore." },
      { status: 500 }
    );
  }
}
