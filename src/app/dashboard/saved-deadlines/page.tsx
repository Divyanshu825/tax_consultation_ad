import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock } from "lucide-react";
import { TaxCalendarClient } from "@/components/compliance/TaxCalendarClient";
import { getServerSession } from "@/lib/auth/session";
import { getPublicTaxCalendar } from "@/services/compliance.service";

async function SavedDeadlinesContent() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  const allEvents = await getPublicTaxCalendar();
  const savedSet = new Set(session.user.savedDeadlines || []);
  const savedEvents = allEvents.filter((ev) => savedSet.has(ev.id));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-[var(--brand-royal)]" />
            <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              Saved Compliance Deadlines
            </h1>
          </div>
          <Link
            href="/tax-calendar"
            className="rounded-xl bg-[var(--brand-royal)] px-3.5 py-2 text-xs font-semibold text-white"
          >
            Browse All Due Dates
          </Link>
        </div>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Your personal shortlist of ITR, GST, and TDS statutory deadlines.
        </p>
      </div>

      {savedEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
          No saved deadlines yet. Visit the{" "}
          <Link href="/tax-calendar" className="text-[var(--brand-royal)] underline">
            Tax Calendar
          </Link>{" "}
          and click &ldquo;Save Reminder&rdquo; on any due date.
        </div>
      ) : (
        <TaxCalendarClient
          events={savedEvents}
          initialSavedIds={session.user.savedDeadlines || []}
        />
      )}
    </div>
  );
}

export default function SavedDeadlinesPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
      }
    >
      <SavedDeadlinesContent />
    </Suspense>
  );
}
