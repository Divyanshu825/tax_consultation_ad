import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { adminUserUpdateSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import type { UserProfile } from "@/types/database";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ uid: string }> }
) {
  const auth = await requireApiSession("super_admin");
  if ("error" in auth) return auth.error;

  const adminAuth = getAdminAuth();
  const db = getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json({ error: "Firebase unavailable" }, { status: 503 });
  }

  const { uid } = await context.params;
  const ref = db.collection("users").doc(uid);
  const snap = await ref.get();
  if (!snap.exists) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const existing = snap.data() as UserProfile;

  const body = await request.json();
  const parsed = adminUserUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user update" }, { status: 400 });
  }

  if (uid === auth.session.uid && parsed.data.active === false) {
    return NextResponse.json(
      { error: "Cannot suspend your own active Super Admin account." },
      { status: 400 }
    );
  }
  if (
    uid === auth.session.uid &&
    parsed.data.role &&
    parsed.data.role !== "super_admin"
  ) {
    return NextResponse.json(
      { error: "Cannot demote your own Super Admin role." },
      { status: 400 }
    );
  }

  const updated: UserProfile = {
    ...existing,
    role: parsed.data.role ?? existing.role,
    active: parsed.data.active ?? existing.active,
    displayName: parsed.data.displayName ?? existing.displayName,
    updatedAt: new Date().toISOString(),
  };

  await ref.set(updated);
  await adminAuth.setCustomUserClaims(uid, { role: updated.role });
  await adminAuth.updateUser(uid, {
    disabled: !updated.active,
    displayName: updated.displayName,
  });

  await recordAuditLog({
    actorUid: auth.session.uid,
    actorEmail: auth.session.email,
    actorName: auth.session.user.displayName,
    action: "user.role_update",
    entityType: "user",
    entityId: uid,
    entityLabel: updated.email,
    details: `Role: ${updated.role}, Active: ${updated.active}`,
  });

  return NextResponse.json({ user: updated });
}
