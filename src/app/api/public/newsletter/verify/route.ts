import { NextResponse } from "next/server";
import { getSiteUrl, isFirebaseAdminConfigured } from "@/config/env";
import { getAdminDb } from "@/lib/firebase/admin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token")?.trim();
  const baseUrl = getSiteUrl();

  if (!token || !isFirebaseAdminConfigured()) {
    return NextResponse.redirect(`${baseUrl}/newsletter?verified=invalid`);
  }

  const db = getAdminDb();
  if (!db) {
    return NextResponse.redirect(`${baseUrl}/newsletter?verified=error`);
  }

  const snap = await db
    .collection("newsletterSubscribers")
    .where("verificationToken", "==", token)
    .limit(1)
    .get();

  if (snap.empty) {
    return NextResponse.redirect(`${baseUrl}/newsletter?verified=invalid`);
  }

  await snap.docs[0].ref.update({
    status: "subscribed",
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.redirect(`${baseUrl}/newsletter?verified=success`);
}
