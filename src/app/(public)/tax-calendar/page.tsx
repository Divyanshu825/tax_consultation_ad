import { Suspense } from "react";
import type { Metadata } from "next";
import { AlertCircle, CalendarClock } from "lucide-react";
import { TaxCalendarClient } from "@/components/compliance/TaxCalendarClient";
import { getServerSession } from "@/lib/auth/session";
import { getPublicTaxCalendar } from "@/services/compliance.service";

export const metadata: Metadata = {
  title: "Indian Tax & Compliance Calendar",
  description:
    "Track Income Tax, GST, TDS, and statutory filing deadlines managed by TaxPeCharcha editors with official portal links.",
};

async function CalendarLoader() {
  const [events, session] = await Promise.all([
    getPublicTaxCalendar(),
    getServerSession(),
  ]);
  const savedIds = session?.user?.savedDeadlines ?? [];
  return <TaxCalendarClient events={events} initialSavedIds={savedIds} />;
}

export default function TaxCalendarPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-[var(--border)] pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-royal)]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
          <CalendarClock className="h-3.5 w-3.5" />
          Compliance Calendar
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Income Tax, GST &amp; TDS Due Dates
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Filter upcoming statutory compliance dates by Financial Year and
          save key dates to your personal dashboard.
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3.5 text-xs text-[var(--text-secondary)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            Deadlines are editorial compliance entries managed in our CMS — not
            an automated live government feed. Always confirm extensions on
            incometax.gov.in or gst.gov.in.
          </span>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl bg-[var(--bg-secondary)]"
              />
            ))}
          </div>
        }
      >
        <CalendarLoader />
      </Suspense>
    </div>
  );
}
