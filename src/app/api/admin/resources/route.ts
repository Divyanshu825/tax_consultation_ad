import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { resourceSchema } from "@/lib/validations/schemas";
import { getAdminResources } from "@/services/compliance.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { DownloadResource } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;
  const resources = await getAdminResources();
  return NextResponse.json({ resources });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = resourceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const ref = db.collection("resources").doc();
  const resource: DownloadResource = {
    id: ref.id,
    ...parsed.data,
    downloads: 0,
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(resource);
  revalidatePublicTags([CACHE_TAGS.resources], ["/", "/resources"]);
  return NextResponse.json({ resource }, { status: 201 });
}
