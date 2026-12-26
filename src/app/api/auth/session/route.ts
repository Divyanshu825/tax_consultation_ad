import { NextResponse } from "next/server";
import { isFirebaseAdminConfigured } from "@/config/env";
import { SITE_CONFIG } from "@/config/site";
import { getServerSession } from "@/lib/auth/session";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/services/analytics.service";
import type { UserProfile } from "@/types/database";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  return NextResponse.json({ authenticated: true, user: session.user });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({ key: `auth:${ip}`, limit: 25, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured on the server." },
      { status: 503 }
    );
  }

  const adminAuth = getAdminAuth();
  const adminDb = getAdminDb();
  if (!adminAuth || !adminDb) {
    return NextResponse.json({ error: "Firebase services unavailable." }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      idToken?: string;
      displayName?: string;
    };
    const idToken = body.idToken?.trim();
    if (!idToken) {
      return NextResponse.json({ error: "Missing Firebase ID token." }, { status: 400 });
    }

    const decoded = await adminAuth.verifyIdToken(idToken, true);
    const userRef = adminDb.collection("users").doc(decoded.uid);
    const snap = await userRef.get();
    const now = new Date().toISOString();

    let profile: UserProfile;

    if (!snap.exists) {
      // Standard registration / first Google sign-in always assigns lowest-privilege 'user' role
      profile = {
        uid: decoded.uid,
        email: decoded.email || "",
        displayName:
          body.displayName?.trim() ||
          decoded.name ||
          decoded.email?.split("@")[0] ||
          "TaxPeCharcha Reader",
        photoURL: decoded.picture || "",
        role: "user",
        active: true,
        emailVerified: Boolean(decoded.email_verified),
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
        lastLoginAt: now,
      };
      await userRef.set(profile);
    } else {
      const existing = snap.data() as UserProfile;
      if (!existing.active) {
        return NextResponse.json(
          { error: "Your account has been suspended. Contact an administrator." },
          { status: 403 }
        );
      }
      profile = {
        ...existing,
        uid: decoded.uid,
        emailVerified: Boolean(decoded.email_verified || existing.emailVerified),
        photoURL: decoded.picture || existing.photoURL || "",
        lastLoginAt: now,
        updatedAt: now,
      };
      await userRef.update({
        emailVerified: profile.emailVerified,
        photoURL: profile.photoURL,
        lastLoginAt: now,
      });
    }

    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SITE_CONFIG.sessionMaxAgeSeconds * 1000,
    });

    if (profile.role !== "user") {
      await recordAuditLog({
        actorUid: profile.uid,
        actorEmail: profile.email,
        actorName: profile.displayName,
        action: "auth.staff_login",
        entityType: "user",
        entityId: profile.uid,
        entityLabel: profile.displayName,
      });
    }

    const res = NextResponse.json({ ok: true, user: profile });
    res.cookies.set(SITE_CONFIG.sessionCookieName, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SITE_CONFIG.sessionMaxAgeSeconds,
    });
    return res;
  } catch (error) {
    console.error("Session error:", error);
    return NextResponse.json(
      { error: "Invalid or expired authentication token." },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SITE_CONFIG.sessionCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
