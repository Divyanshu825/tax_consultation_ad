import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { calendarEventSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { getAdminTaxCalendar } from "@/services/compliance.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { TaxCalendarEvent } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;
  const events = await getAdminTaxCalendar();
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const auth = await requireApiSession("editor");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = await request.json();
  const parsed = calendarEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const ref = db.collection("taxCalendar").doc();
  const event: TaxCalendarEvent = {
    id: ref.id,
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };

  await ref.set(event);
  revalidatePublicTags([CACHE_TAGS.calendar], ["/", "/tax-calendar"]);

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorEmail: auth.session.email,
    actorName: auth.session.user.displayName,
    action: "calendar.create",
    entityType: "taxCalendar",
    entityId: event.id,
    entityLabel: event.title,
  });

  return NextResponse.json({ event }, { status: 201 });
}
