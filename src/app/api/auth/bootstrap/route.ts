import { NextResponse } from "next/server";
import { isFirebaseAdminConfigured } from "@/config/env";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { bootstrapSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { revalidatePublicTags } from "@/services/revalidate";
import { seedInitialPlatformConfig } from "@/services/settings.service";
import type { UserProfile } from "@/types/database";

export async function GET() {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({
      configured: false,
      needsBootstrap: false,
      requiresSecret: Boolean(process.env.ADMIN_BOOTSTRAP_SECRET?.trim()),
    });
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ configured: false, needsBootstrap: false });
  }

  const admins = await db
    .collection("users")
    .where("role", "in", ["super_admin", "admin"])
    .limit(1)
    .get();

  return NextResponse.json({
    configured: true,
    needsBootstrap: admins.empty,
    requiresSecret: Boolean(process.env.ADMIN_BOOTSTRAP_SECRET?.trim()),
  });
}

export async function POST(request: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK environment variables are missing." },
      { status: 503 }
    );
  }

  const adminAuth = getAdminAuth();
  const adminDb = getAdminDb();
  if (!adminAuth || !adminDb) {
    return NextResponse.json({ error: "Firebase unavailable." }, { status: 503 });
  }

  try {
    const existingAdmins = await adminDb
      .collection("users")
      .where("role", "in", ["super_admin", "admin"])
      .limit(1)
      .get();

    if (!existingAdmins.empty) {
      return NextResponse.json(
        { error: "A Super Admin already exists. Sign in at /admin/login." },
        { status: 409 }
      );
    }

    const body = await request.json();
    const parsed = bootstrapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input." },
        { status: 400 }
      );
    }

    const expectedSecret = process.env.ADMIN_BOOTSTRAP_SECRET?.trim();
    if (expectedSecret && parsed.data.secret !== expectedSecret) {
      return NextResponse.json({ error: "Invalid bootstrap secret." }, { status: 403 });
    }

    const { email, password, displayName } = parsed.data;
    let userRecord;
    try {
      userRecord = await adminAuth.getUserByEmail(email);
      await adminAuth.updateUser(userRecord.uid, { password, displayName });
    } catch {
      userRecord = await adminAuth.createUser({
        email,
        password,
        displayName,
        emailVerified: true,
      });
    }

    await adminAuth.setCustomUserClaims(userRecord.uid, { role: "super_admin" });

    const now = new Date().toISOString();
    const profile: UserProfile = {
      uid: userRecord.uid,
      email,
      displayName,
      role: "super_admin",
      active: true,
      emailVerified: true,
      preferences: {
        language: "en",
        followedCategories: [],
        emailAlerts: true,
        deadlineReminders: true,
      },
      savedDeadlines: [],
      readNotificationIds: [],
      createdAt: now,
      updatedAt: now,
    };

    await adminDb.collection("users").doc(userRecord.uid).set(profile);
    await seedInitialPlatformConfig();
    revalidatePublicTags();

    await recordAuditLog({
      actorUid: userRecord.uid,
      actorEmail: email,
      actorName: displayName,
      action: "system.bootstrap_super_admin",
      entityType: "user",
      entityId: userRecord.uid,
      entityLabel: displayName,
    });

    return NextResponse.json({ ok: true, uid: userRecord.uid }, { status: 201 });
  } catch (error) {
    console.error("Bootstrap error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Bootstrap failed." },
      { status: 500 }
    );
  }
}
