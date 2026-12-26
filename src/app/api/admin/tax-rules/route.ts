import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/auth/session";
import { DEFAULT_TAX_RULES } from "@/features/calculators/default-rules";
import { getAdminDb } from "@/lib/firebase/admin";
import { recordAuditLog } from "@/services/analytics.service";
import { CACHE_TAGS, revalidatePublicTags } from "@/services/revalidate";
import type { TaxRuleSet } from "@/types/calculator";

export async function GET() {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ rules: DEFAULT_TAX_RULES });

  const snap = await db.collection("taxRules").get();
  const rules = snap.empty
    ? DEFAULT_TAX_RULES
    : snap.docs.map((d) => d.data() as TaxRuleSet);
  return NextResponse.json({ rules });
}

export async function PUT(request: Request) {
  const auth = await requireApiSession("admin");
  if ("error" in auth) return auth.error;

  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });

  try {
    const rule = (await request.json()) as TaxRuleSet;
    if (!rule.id || !rule.financialYear || !rule.newRegime || !rule.oldRegime) {
      return NextResponse.json({ error: "Invalid tax rule structure" }, { status: 400 });
    }

    const updated: TaxRuleSet = {
      ...rule,
      updatedAt: new Date().toISOString(),
    };
    await db.collection("taxRules").doc(rule.id).set(updated);
    revalidatePublicTags([CACHE_TAGS.taxRules], ["/calculators", "/calculators/income-tax"]);

    await recordAuditLog({
      actorUid: auth.session.uid,
      actorEmail: auth.session.email,
      actorName: auth.session.user.displayName,
      action: "taxRules.update",
      entityType: "taxRules",
      entityId: rule.id,
      entityLabel: `FY ${rule.financialYear} (v${rule.version})`,
    });

    return NextResponse.json({ rule: updated });
  } catch {
    return NextResponse.json({ error: "Failed to save tax rules" }, { status: 500 });
  }
}
