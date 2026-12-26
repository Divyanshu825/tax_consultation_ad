import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isFirebaseAdminConfigured } from "@/config/env";
import {
  ROLE_HIERARCHY,
  SITE_CONFIG,
  type UserRole,
} from "@/config/site";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import type { UserProfile } from "@/types/database";

export interface AuthenticatedSession {
  uid: string;
  email: string;
  user: UserProfile;
}

export function hasRoleAtLeast(role: UserRole, required: UserRole): boolean {
  return ROLE_HIERARCHY[role] >= ROLE_HIERARCHY[required];
}

export async function getServerSession(): Promise<AuthenticatedSession | null> {
  if (!isFirebaseAdminConfigured()) return null;
  const adminAuth = getAdminAuth();
  const adminDb = getAdminDb();
  if (!adminAuth || !adminDb) return null;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SITE_CONFIG.sessionCookieName)?.value;
    if (!token) return null;

    const decoded = await adminAuth.verifySessionCookie(token, true);
    const snap = await adminDb.collection("users").doc(decoded.uid).get();
    if (!snap.exists) return null;

    const profile = snap.data() as UserProfile;
    if (!profile.active) return null;

    return {
      uid: decoded.uid,
      email: profile.email || decoded.email || "",
      user: { ...profile, uid: decoded.uid },
    };
  } catch {
    return null;
  }
}

export async function requireApiSession(
  minimumRole: UserRole = "user"
): Promise<{ session: AuthenticatedSession } | { error: NextResponse }> {
  if (!isFirebaseAdminConfigured()) {
    return {
      error: NextResponse.json(
        { error: "Firebase Admin SDK is not configured." },
        { status: 503 }
      ),
    };
  }

  const session = await getServerSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }

  if (!hasRoleAtLeast(session.user.role, minimumRole)) {
    return {
      error: NextResponse.json(
        { error: `Insufficient permissions. Requires ${minimumRole} role.` },
        { status: 403 }
      ),
    };
  }

  return { session };
}
