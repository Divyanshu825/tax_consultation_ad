import { NextResponse } from "next/server";
import { incrementDailyAnalytics } from "@/services/analytics.service";

export async function POST() {
  await incrementDailyAnalytics("calculatorRuns");
  return NextResponse.json({ ok: true });
}
