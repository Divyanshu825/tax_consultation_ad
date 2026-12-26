import crypto from "crypto";
import { NextResponse } from "next/server";
import { isFirebaseAdminConfigured } from "@/config/env";
import { getAdminDb } from "@/lib/firebase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { newsletterSchema } from "@/lib/validations/schemas";
import { incrementDailyAnalytics } from "@/services/analytics.service";
import { sendNewsletterConfirmationEmail } from "@/services/email.service";
import type { NewsletterSubscriber } from "@/types/database";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({ key: `nl:${ip}`, limit: 10, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many subscription requests. Please try again shortly." },
      { status: 429 }
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured yet." },
      { status: 503 }
    );
  }
  const db = getAdminDb();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email address." },
        { status: 400 }
      );
    }

    const emailNormalized = parsed.data.email.toLowerCase();
    const docId = Buffer.from(emailNormalized).toString("base64url");
    const ref = db.collection("newsletterSubscribers").doc(docId);
    const existing = await ref.get();

    if (
      existing.exists &&
      (existing.data() as NewsletterSubscriber).status === "subscribed"
    ) {
      return NextResponse.json({
        ok: true,
        alreadySubscribed: true,
        message: "You are already subscribed to TaxPeCharcha updates.",
      });
    }

    const token = crypto.randomBytes(24).toString("hex");
    const now = new Date().toISOString();

    // Send confirmation email if Resend is configured; otherwise activate directly while recording token
    const emailRes = await sendNewsletterConfirmationEmail({
      email: emailNormalized,
      name: parsed.data.name,
      verificationToken: token,
    });

    const subscriber: NewsletterSubscriber = {
      id: docId,
      email: emailNormalized,
      name: parsed.data.name,
      language: parsed.data.language,
      status: emailRes.sent ? "pending" : "subscribed",
      verificationToken: token,
      source: parsed.data.source,
      createdAt: existing.exists
        ? (existing.data() as NewsletterSubscriber).createdAt
        : now,
      updatedAt: now,
    };

    await ref.set(subscriber);
    await incrementDailyAnalytics("newSubscribers");

    return NextResponse.json(
      {
        ok: true,
        emailConfirmationSent: emailRes.sent,
        message: emailRes.sent
          ? "Confirmation email sent! Please check your inbox to activate your subscription."
          : "Subscribed to TaxPeCharcha Weekly Dispatch.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Newsletter error:", error);
    return NextResponse.json(
      { error: "Unable to process subscription right now." },
      { status: 500 }
    );
  }
}
