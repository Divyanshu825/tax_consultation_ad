import type { Metadata } from "next";
import { BellRing, ExternalLink, FileBadge2 } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import { getPublicNotifications } from "@/services/compliance.service";

export const metadata: Metadata = {
  title: "Government Tax Notifications & Circulars",
  description:
    "CBDT, CBIC, GST Council, and RBI regulatory notifications, circulars, and portal advisories.",
};

export default async function NotificationsPage() {
  const notifications = await getPublicNotifications();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-[var(--border)] pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-royal)]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
          <BellRing className="h-3.5 w-3.5" />
          Regulatory Updates
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Notifications, Circulars &amp; Amendments
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Structured briefs on Income Tax (CBDT), GST (CBIC), RBI circulars,
          and compliance announcements curated by our editors.
        </p>
      </header>

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-secondary)]">
          No published regulatory notifications right now.
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((note) => (
            <article
              key={note.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[var(--brand-royal)]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[var(--brand-royal)]">
                    {note.category}
                  </span>
                  {note.priority === "urgent" ? (
                    <span className="rounded-md bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase text-rose-500">
                      Urgent
                    </span>
                  ) : note.priority === "important" ? (
                    <span className="rounded-md bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400">
                      Important
                    </span>
                  ) : null}
                  {note.referenceNumber ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
                      <FileBadge2 className="h-3.5 w-3.5" />
                      {note.referenceNumber}
                    </span>
                  ) : null}
                </div>
                <span className="text-xs text-[var(--text-secondary)]">
                  {formatDate(note.publishedAt || note.createdAt)}
                </span>
              </div>

              <h2 className="mt-3 font-heading text-lg font-bold text-[var(--text-primary)]">
                {note.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {note.summary}
              </p>
              {note.body && note.body !== note.summary ? (
                <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[var(--text-secondary)]">
                  {note.body}
                </p>
              ) : null}

              {note.officialPortalUrl ? (
                <a
                  href={note.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-royal)] hover:underline"
                >
                  Read on Official Government Portal
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
