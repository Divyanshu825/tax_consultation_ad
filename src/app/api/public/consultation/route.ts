import { NextResponse } from "next/server";
import { isFirebaseAdminConfigured } from "@/config/env";
import { getServerSession } from "@/lib/auth/session";
import { getAdminDb } from "@/lib/firebase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { consultationSchema } from "@/lib/validations/schemas";
import { sendConsultationConfirmationEmail } from "@/services/email.service";
import type { AuthorProfile, ConsultationLead } from "@/types/database";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit({ key: `consult:${ip}`, limit: 8, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many inquiry submissions. Please wait a minute." },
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
    const parsed = consultationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry form." },
        { status: 400 }
      );
    }

    const session = await getServerSession();
    let expertName = "";
    if (parsed.data.expertId) {
      const expDoc = await db.collection("authors").doc(parsed.data.expertId).get();
      if (expDoc.exists) {
        expertName = (expDoc.data() as AuthorProfile).name;
      }
    }

    const now = new Date().toISOString();
    const ref = db.collection("consultationLeads").doc();
    const lead: ConsultationLead = {
      id: ref.id,
      uid: session?.uid,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      category: parsed.data.category,
      expertId: parsed.data.expertId || undefined,
      expertName: expertName || undefined,
      preferredContact: parsed.data.preferredContact,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "new",
      createdAt: now,
      updatedAt: now,
    };

    await ref.set(lead);

    await sendConsultationConfirmationEmail({
      email: lead.email,
      name: lead.name,
      subject: lead.subject,
      category: lead.category,
    });

    return NextResponse.json(
      {
        ok: true,
        id: lead.id,
        message:
          "Your consultation inquiry has been submitted. Our advisory desk will review your query and contact you via your preferred method.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Consultation lead error:", error);
    return NextResponse.json(
      { error: "Unable to submit consultation inquiry right now." },
      { status: 500 }
    );
  }
}
