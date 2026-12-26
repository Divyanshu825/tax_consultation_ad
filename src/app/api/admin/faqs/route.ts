import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { faqSchema } from "@/lib/validations/schemas";
import { getAdminFaqs } from "@/services/compliance.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { FaqEntry } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;
  const faqs = await getAdminFaqs();
  return NextResponse.json({ faqs });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = faqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const ref = db.collection("faqs").doc();
  const faq: FaqEntry = {
    id: ref.id,
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(faq);
  revalidatePublicTags([CACHE_TAGS.faqs], ["/faqs", "/tax-glossary"]);
  return NextResponse.json({ faq }, { status: 201 });
}
