import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { slugify } from "@/lib/utils/format";
import { tagSchema } from "@/lib/validations/schemas";
import { getAdminTags } from "@/services/blog.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { Tag } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("author");
  if ("error" in auth) return auth.error;
  const tags = await getAdminTags();
  return NextResponse.json({ tags });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = tagSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid tag payload" }, { status: 400 });
  }

  const slug = slugify(parsed.data.slug || parsed.data.name);
  const now = new Date().toISOString();
  const tag: Tag = {
    id: slug,
    name: parsed.data.name,
    slug,
    description: parsed.data.description,
    createdAt: now,
    updatedAt: now,
  };

  await db.collection("tags").doc(slug).set(tag);
  revalidatePublicTags([CACHE_TAGS.tags], ["/blog"]);
  return NextResponse.json({ tag }, { status: 201 });
}
