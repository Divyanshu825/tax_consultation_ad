import { Suspense } from "react";
import type { Metadata } from "next";
import { BriefcaseBusiness, ShieldCheck } from "lucide-react";
import { ConsultationFormClient } from "@/components/consultation/ConsultationFormClient";
import { getPublicAuthors } from "@/services/blog.service";

export const metadata: Metadata = {
  title: "Book a Tax & Compliance Consultation Inquiry",
  description:
    "Submit a consultation inquiry for Income Tax notices, GST audits, capital gains, or MSME compliance review.",
};

interface BookPageProps {
  searchParams: Promise<{ expert?: string }>;
}

async function ConsultationLoader({ searchParams }: BookPageProps) {
  const [sp, experts] = await Promise.all([searchParams, getPublicAuthors()]);
  return (
    <ConsultationFormClient
      experts={experts}
      preselectedExpertId={sp.expert}
    />
  );
}

export default function BookConsultationPage(props: BookPageProps) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-royal)]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
          <BriefcaseBusiness className="h-3.5 w-3.5" />
          Expert Consultation Inquiry
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Request a Tax or GST Consultation
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Share your query below. Our team reviews every inquiry and replies via
          your preferred contact channel to schedule an advisory session.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
            }
          >
            <ConsultationLoader searchParams={props.searchParams} />
          </Suspense>
        </div>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <ShieldCheck className="h-6 w-6 text-[var(--brand-emerald)]" />
            <h2 className="mt-3 font-heading text-base font-bold text-[var(--text-primary)]">
              What Happens Next?
            </h2>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <li>1. Your inquiry is stored securely in our Admin Lead Desk.</li>
              <li>
                2. An advisor reviews your category (Income Tax, GST, TDS, or
                Capital Gains).
              </li>
              <li>
                3. We confirm availability and consultation fee expectations
                before any commitment.
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
