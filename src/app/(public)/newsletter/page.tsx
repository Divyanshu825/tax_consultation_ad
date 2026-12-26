import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckCircle2, MailCheck } from "lucide-react";
import { NewsletterForm } from "@/components/common/NewsletterForm";

export const metadata: Metadata = {
  title: "TaxPeCharcha Weekly Compliance Dispatch",
  description:
    "Subscribe to TaxPeCharcha for CBDT circulars, GST due dates, and simplified tax strategy briefs.",
};

interface NewsletterPageProps {
  searchParams: Promise<{ verified?: string }>;
}

async function NewsletterContent({ searchParams }: NewsletterPageProps) {
  const sp = await searchParams;
  const verifiedStatus = sp.verified;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      {verifiedStatus ? (
        <div
          className={`mb-8 rounded-2xl border p-6 ${
            verifiedStatus === "success"
              ? "border-[var(--brand-emerald)]/35 bg-[var(--brand-emerald)]/10"
              : "border-rose-500/35 bg-rose-500/10"
          }`}
        >
          <p className="font-heading text-base font-bold text-[var(--text-primary)]">
            {verifiedStatus === "success"
              ? "Subscription Verified!"
              : "Verification Link Invalid or Expired"}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {verifiedStatus === "success"
              ? "You will now receive our weekly Indian Tax & GST compliance dispatches."
              : "Please subscribe again below to receive a fresh confirmation link."}
          </p>
        </div>
      ) : null}

      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-royal)]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
          <MailCheck className="h-3.5 w-3.5" />
          Weekly Compliance Dispatch
        </span>
        <h1 className="mt-4 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Never Miss an Income Tax or GST Deadline Again.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Join CAs, business owners, and salaried taxpayers getting concise
          summaries of budget changes, CBDT/CBIC notifications, and due-date
          alerts.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            "Zero spam — once a week + urgent due-date alerts",
            "Duplicate-safe & one-click unsubscribe anytime",
            "Covers Income Tax, GST, TDS, and Capital Gains",
          ].map((point) => (
            <div
              key={point}
              className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-4 text-xs text-[var(--text-primary)]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-emerald)]" />
              <span>{point}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-6">
          <NewsletterForm source="newsletter-page" />
        </div>
      </div>
    </div>
  );
}

export default function NewsletterPage(props: NewsletterPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-14">
          <div className="h-64 animate-pulse rounded-3xl bg-[var(--bg-secondary)]" />
        </div>
      }
    >
      <NewsletterContent searchParams={props.searchParams} />
    </Suspense>
  );
}
