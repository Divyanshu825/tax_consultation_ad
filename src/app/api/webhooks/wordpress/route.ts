import { NextResponse } from "next/server";
import { getWordPressConfig } from "@/lib/wordpress/wordpress.config";
import { syncFromWordPressPost } from "@/lib/wordpress/wordpress.sync";
import type { WordPressPost } from "@/lib/wordpress/wordpress.types";

export async function POST(req: Request) {
  try {
    const { webhookSecret } = getWordPressConfig();
    if (webhookSecret) {
      const incomingSecret = req.headers.get("x-wp-webhook-secret") || "";
      if (incomingSecret !== webhookSecret) {
        return NextResponse.json({ error: "Unauthorized webhook" }, { status: 401 });
      }
    }

    const body = (await req.json()) as {
      eventId?: string;
      post?: WordPressPost;
    };

    if (!body?.post?.id) {
      return NextResponse.json(
        { error: "Invalid webhook payload: missing post.id" },
        { status: 400 }
      );
    }

    const result = await syncFromWordPressPost(body.post, body.eventId);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("WordPress webhook error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook processing failed" },
      { status: 500 }
    );
  }
}
