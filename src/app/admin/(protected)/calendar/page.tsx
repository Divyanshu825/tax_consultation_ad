import { Suspense } from "react";
import { connection } from "next/server";
import { CalendarManagerClient } from "@/components/admin/CalendarManagerClient";
import { getAdminTaxCalendar } from "@/services/compliance.service";

async function CalendarContent() {
  await connection();
  const events = await getAdminTaxCalendar();
  return <CalendarManagerClient initialEvents={events} />;
}

export default function AdminCalendarPage() {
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
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <CalendarContent />
      </Suspense>
    </div>
  );
}
