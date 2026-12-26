import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { getAdminUsers } from "@/services/analytics.service";

export async function GET() {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;
  const users = await getAdminUsers();
  return NextResponse.json({ users });
}
