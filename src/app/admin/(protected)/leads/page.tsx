import { LeadsManagerClient } from "@/components/admin/LeadsManagerClient";
import { getAdminConsultationLeads } from "@/services/analytics.service";

export default async function AdminLeadsPage() {
  const leads = await getAdminConsultationLeads();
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
      <LeadsManagerClient initialLeads={leads} />
    </div>
  );
}
