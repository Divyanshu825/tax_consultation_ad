import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { slugify } from "@/lib/utils/format";
import { authorSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { getAdminAuthors } from "@/services/blog.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { AuthorProfile } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;
  const authors = await getAdminAuthors();
  return NextResponse.json({ authors });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = authorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = slugify(d.slug || d.name) || `expert-${Date.now()}`;
  const now = new Date().toISOString();
  const ref = db.collection("authors").doc();

  const author: AuthorProfile = {
    id: ref.id,
    ...d,
    slug,
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(author);
  revalidatePublicTags([CACHE_TAGS.authors], ["/", "/experts", "/book-consultation"]);

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorEmail: auth.session.email,
    actorName: auth.session.user.displayName,
    action: "author.create",
    entityType: "author",
    entityId: author.id,
    entityLabel: author.name,
  });

  return NextResponse.json({ author }, { status: 201 });
}
