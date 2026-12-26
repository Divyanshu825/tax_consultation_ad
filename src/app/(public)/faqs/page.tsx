import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, HelpCircle } from "lucide-react";
import { getPublicFaqsAndGlossary } from "@/services/compliance.service";

export const metadata: Metadata = {
  title: "Tax FAQs & Beginner Knowledge Center",
  description:
    "Answers to frequently asked Indian Income Tax, GST, TDS, and ITR filing questions in English and Hindi.",
};

export default async function FaqsPage() {
  const items = await getPublicFaqsAndGlossary();
  const faqs = items.filter((i) => i.kind === "faq");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-[var(--border)] pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-royal)]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
          <HelpCircle className="h-3.5 w-3.5" />
          Knowledge Center
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Frequently Asked Tax Questions
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Clear, step-by-step answers on choosing regimes, filing GST returns,
          claiming HRA, and avoiding compliance penalties.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/tax-glossary"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-royal)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--brand-royal)]" />
            Explore Tax Glossary
          </Link>
        </div>
      </header>

      {faqs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-secondary)]">
          No FAQs published yet.
        </div>
      ) : (
        <div className="space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.id}
              className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 open:border-[var(--brand-royal)]/40"
            >
              <summary className="cursor-pointer list-none font-heading text-base font-bold text-[var(--text-primary)]">
                <div className="flex items-start justify-between gap-4">
                  <span>{faq.question}</span>
                  <span className="rounded-md bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                    {faq.category}
                  </span>
                </div>
                {faq.questionHi ? (
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                    {faq.questionHi}
                  </p>
                ) : null}
              </summary>
              <div className="mt-4 border-t border-[var(--border)] pt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                <p>{faq.answer}</p>
                {faq.answerHi ? (
                  <p className="mt-2 text-xs italic">{faq.answerHi}</p>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
