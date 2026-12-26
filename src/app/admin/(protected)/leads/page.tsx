import { Suspense } from "react";
import { connection } from "next/server";
import { LeadsManagerClient } from "@/components/admin/LeadsManagerClient";
import { getAdminConsultationLeads } from "@/services/analytics.service";

async function LeadsContent() {
  await connection();
  const leads = await getAdminConsultationLeads();
  return <LeadsManagerClient initialLeads={leads} />;
}

export default function AdminLeadsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Consultation Leads Desk
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Track client inquiries from <code>/book-consultation</code> and{" "}
          <code>/contact</code> across intake stages.
        </p>
      </div>
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <LeadsContent />
      </Suspense>
    </div>
  );
}
