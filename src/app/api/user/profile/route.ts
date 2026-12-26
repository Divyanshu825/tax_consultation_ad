import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { userPreferencesSchema } from "@/lib/validations/schemas";

export async function GET() {
  const auth = await requireApiSession("user");
  if ("error" in auth) return auth.error;
  return NextResponse.json({ user: auth.session.user });
}

export async function PATCH(request: Request) {
  const auth = await requireApiSession("user");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const body = await request.json();
    const parsed = userPreferencesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update." },
        { status: 400 }
      );
    }

    const existing = auth.session.user;
    const updatedPreferences = {
      ...existing.preferences,
      ...(parsed.data.preferences || {}),
    };

    const patch = {
      displayName: parsed.data.displayName ?? existing.displayName,
      phone: parsed.data.phone ?? existing.phone ?? "",
      bio: parsed.data.bio ?? existing.bio ?? "",
      preferences: updatedPreferences,
      updatedAt: new Date().toISOString(),
    };

    await db.collection("users").doc(auth.session.uid).update(patch);
    return NextResponse.json({ ok: true, user: { ...existing, ...patch } });
  } catch {
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
