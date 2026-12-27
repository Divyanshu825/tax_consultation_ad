import { NextResponse } from "next/server";
import { ADMIN_ROLES } from "@/config/site";
import { getServerSession } from "@/lib/auth/session";
import { wordpressClient } from "@/lib/wordpress/wordpress.client";
import { getWordPressConfig } from "@/lib/wordpress/wordpress.config";
import {
  getWpSyncLogs,
  importAllFromWordPress,
  pushAllNativeBlogsToWordPress,
} from "@/lib/wordpress/wordpress.sync";

async function requireAdmin() {
  const session = await getServerSession();
  if (!session || !ADMIN_ROLES.includes(session.user.role)) {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cfg = getWordPressConfig();
  const [connection, logs] = await Promise.all([
    wordpressClient.testConnection().catch((err) => ({
      ok: false,
      mode: cfg.provider,
      siteUrl: cfg.baseUrl,
      error: err instanceof Error ? err.message : "Connection failed",
    })),
    getWpSyncLogs(30),
  ]);

  return NextResponse.json({
    provider: cfg.provider,
    baseUrl: cfg.baseUrl,
    connection,
    logs,
  });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { action?: string };

    if (body.action === "test") {
      const connection = await wordpressClient.testConnection();
      return NextResponse.json({ ok: connection.ok, connection });
    }

    if (body.action === "import") {
      const summary = await importAllFromWordPress();
      return NextResponse.json({ ok: true, summary });
    }

    if (body.action === "push_all") {
      const summary = await pushAllNativeBlogsToWordPress();
      return NextResponse.json({ ok: true, summary });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Operation failed" },
      { status: 500 }
    );
  }
}
