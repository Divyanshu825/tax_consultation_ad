import type { Metadata } from "next";
import { BookMarked } from "lucide-react";
import { getPublicFaqsAndGlossary } from "@/services/compliance.service";

export const metadata: Metadata = {
  title: "Indian Tax & Finance Glossary",
  description:
    "Plain-English and Hindi definitions for key Income Tax, GST, TDS, Assessment Year, Form 26AS, AIS, and ITC terms.",
};

export default async function TaxGlossaryPage() {
  const items = await getPublicFaqsAndGlossary();
  const glossaryTerms = items.filter((i) => i.kind === "glossary");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-[var(--border)] pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-emerald)]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-emerald)]">
          <BookMarked className="h-3.5 w-3.5" />
          Tax Glossary
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Key Tax &amp; Compliance Terminology
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Essential definitions every Indian taxpayer and business owner should
          know before reading circulars or filing returns.
        </p>
      </header>

      {glossaryTerms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-secondary)]">
          No glossary entries published yet.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {glossaryTerms.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-lg font-bold text-[var(--brand-royal)]">
                  {item.term || item.question}
                </h2>
                <span className="rounded-md bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                  {item.category}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.answer}
              </p>
              {item.answerHi ? (
                <p className="mt-2 border-t border-[var(--border)] pt-2 text-xs text-[var(--text-secondary)]">
                  {item.answerHi}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
