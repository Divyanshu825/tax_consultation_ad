import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const { id } = await context.params;
  await db.collection("faqs").doc(id).delete();
  revalidatePublicTags([CACHE_TAGS.faqs], ["/faqs", "/tax-glossary"]);
  return NextResponse.json({ ok: true });
}
