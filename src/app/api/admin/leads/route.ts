import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { getAdminConsultationLeads, recordAuditLog } from "@/services/analytics.service";
import type { ConsultationLead, ConsultationStatus } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;
  const leads = await getAdminConsultationLeads();
  return NextResponse.json({ leads });
}

export async function PATCH(request: Request) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  const body = (await request.json()) as {
    id?: string;
    status?: ConsultationStatus;
    adminNotes?: string;
  };
  if (!body.id) return NextResponse.json({ error: "Missing lead id" }, { status: 400 });

  const ref = db.collection("consultationLeads").doc(body.id);
  const snap = await ref.get();
  if (!snap.exists) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  const existing = snap.data() as ConsultationLead;

  const updated: ConsultationLead = {
    ...existing,
    status: body.status ?? existing.status,
    adminNotes: body.adminNotes ?? existing.adminNotes,
    updatedAt: new Date().toISOString(),
  };
  await ref.set(updated);

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorEmail: auth.session.email,
    actorName: auth.session.user.displayName,
    action: "lead.update",
    entityType: "consultationLead",
    entityId: updated.id,
    entityLabel: updated.subject,
    details: `Status: ${updated.status}`,
  });

  return NextResponse.json({ lead: updated });
}
