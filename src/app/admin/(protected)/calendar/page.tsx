import { CalendarManagerClient } from "@/components/admin/CalendarManagerClient";
import { getAdminTaxCalendar } from "@/services/compliance.service";

export default async function AdminCalendarPage() {
  const events = await getAdminTaxCalendar();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Tax Calendar Management
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Add, organize, and remove due dates shown on <code>/tax-calendar</code>{" "}
          and homepage deadlines widget.
        </p>
      </div>
      <CalendarManagerClient initialEvents={events} />
    </div>
  );
}
