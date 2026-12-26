import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { appSettingsSchema } from "@/lib/validations/schemas";
import { recordAuditLog } from "@/services/analytics.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import {
  getLiveAppSettings,
  seedInitialPlatformConfig,
} from "@/services/settings.service";
import type { AppSettings } from "@/types/database";

export async function GET() {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;
  const settings = await getLiveAppSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const body = await request.json();
    const parsed = appSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const settings: AppSettings = {
      ...parsed.data,
      id: "default",
      updatedAt: new Date().toISOString(),
    };

    await db.collection("appSettings").doc("default").set(settings);
    revalidatePublicTags([CACHE_TAGS.settings], ["/", "/blog", "/about"]);

    await recordAuditLog({
      actorUid: auth.session.uid,
      actorEmail: auth.session.email,
      actorName: auth.session.user.displayName,
      action: "settings.update",
      entityType: "appSettings",
      entityId: "default",
      entityLabel: settings.siteName,
    });

    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}

export async function POST() {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const result = await seedInitialPlatformConfig();
  revalidatePublicTags();
  return NextResponse.json(result);
}
