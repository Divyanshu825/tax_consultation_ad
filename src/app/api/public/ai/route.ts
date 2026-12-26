import { NextResponse } from "next/server";
import { getAiProviderStatus, isFirebaseAdminConfigured } from "@/config/env";
import { getServerSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { aiAssistantSchema } from "@/lib/validations/schemas";
import { queryTaxAssistant } from "@/services/ai.service";
import { incrementDailyAnalytics } from "@/services/analytics.service";
import type { AiConversation, ChatMessage } from "@/types/database";

export async function GET() {
  const aiStatus = getAiProviderStatus();
  const session = await getServerSession();
  let conversations: AiConversation[] = [];

  if (session && isFirebaseAdminConfigured()) {
    const db = getAdminDb();
    if (db) {
      const snap = await db
        .collection("conversations")
        .where("uid", "==", session.uid)
        .get();
      conversations = snap.docs
        .map((d) => d.data() as AiConversation)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 15);
    }
  }

  return NextResponse.json({
    configured: aiStatus.configured,
    provider: aiStatus.provider,
    authenticated: Boolean(session),
    conversations,
  });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({ key: `ai:${ip}`, limit: 15, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit reached for AI queries. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = aiAssistantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid query." },
        { status: 400 }
      );
    }

    const session = await getServerSession();
    const db = isFirebaseAdminConfigured() ? getAdminDb() : null;

    let history: Array<{ role: "user" | "assistant"; content: string }> = [];
    let existingConv: AiConversation | null = null;

    if (session && db && parsed.data.conversationId) {
      const convDoc = await db
        .collection("conversations")
        .doc(parsed.data.conversationId)
        .get();
      if (convDoc.exists) {
        const data = convDoc.data() as AiConversation;
        if (data.uid === session.uid) {
          existingConv = data;
          history = data.messages.map((m) => ({
            role: m.role,
            content: m.content,
          }));
        }
      }
    }

    const result = await queryTaxAssistant({
      message: parsed.data.message,
      language: parsed.data.language,
      articleSlug: parsed.data.articleSlug,
      history,
    });

    if (!result.configured) {
      return NextResponse.json(
        {
          configured: false,
          error: result.error,
        },
        { status: 503 }
      );
    }

    if (result.error || !result.answer) {
      return NextResponse.json(
        {
          configured: true,
          error: result.error || "Failed to generate answer.",
        },
        { status: 502 }
      );
    }

    await incrementDailyAnalytics("aiQueries");

    let savedConversationId = parsed.data.conversationId || null;
    if (session && db) {
      const now = new Date().toISOString();
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: parsed.data.message,
        createdAt: now,
      };
      const aiMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: result.answer,
        citations: result.citations,
        createdAt: now,
      };

      const ref = existingConv
        ? db.collection("conversations").doc(existingConv.id)
        : db.collection("conversations").doc();
      savedConversationId = ref.id;

      const updated: AiConversation = existingConv
        ? {
            ...existingConv,
            language: parsed.data.language,
            messages: [...existingConv.messages, userMsg, aiMsg],
            updatedAt: now,
          }
        : {
            id: ref.id,
            uid: session.uid,
            title: parsed.data.message.slice(0, 80),
            language: parsed.data.language,
            messages: [userMsg, aiMsg],
            createdAt: now,
            updatedAt: now,
          };

      await ref.set(updated);
    }

    return NextResponse.json({
      configured: true,
      provider: result.provider,
      answer: result.answer,
      citations: result.citations || [],
      conversationId: savedConversationId,
    });
  } catch (error) {
    console.error("AI endpoint error:", error);
    return NextResponse.json({ error: "AI request failed." }, { status: 500 });
  }
}
