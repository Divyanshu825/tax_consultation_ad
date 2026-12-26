import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, ExternalLink, UserCheck } from "lucide-react";
import { getPublicAuthors } from "@/services/blog.service";

export const metadata: Metadata = {
  title: "Tax & GST Experts Directory",
  description:
    "Connect with vetted Chartered Accountants, GST practitioners, and financial compliance contributors on TaxPeCharcha.",
};

export default async function ExpertsPage() {
  const experts = await getPublicAuthors();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-royal)]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
            <Award className="h-3.5 w-3.5" />
            Verified Contributors &amp; Advisors
          </span>
          <h1 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
            Tax &amp; Compliance Specialists
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            Browse our CMS-managed editorial authors and tax professionals. Submit
            a consultation inquiry to coordinate an advisory call.
          </p>
        </div>

        <Link
          href="/book-consultation"
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-royal)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Request Consultation
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      {experts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-secondary)]">
          No expert profiles have been published in Admin &gt; Authors yet. You
          can still submit a general inquiry via our{" "}
          <Link
            href="/book-consultation"
            className="font-semibold text-[var(--brand-royal)] underline"
          >
            consultation inquiry form
          </Link>
          .
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {experts.map((expert) => (
            <div
              key={expert.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div>
                <div className="flex items-center gap-4">
                  {expert.avatarUrl ? (
                    <Image
                      src={expert.avatarUrl}
                      alt={expert.name}
                      width={56}
                      height={56}
                      unoptimized
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand-navy)] text-base font-bold text-white">
                      {expert.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
                        {expert.name}
                      </h2>
                      <UserCheck className="h-4 w-4 text-[var(--brand-emerald)]" />
                    </div>
                    <p className="text-xs font-medium text-[var(--brand-royal)]">
                      {expert.designation}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {expert.qualifications}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {expert.bio}
                </p>

                {expert.specialties.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {expert.specialties.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-md bg-[var(--bg-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)]"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
                {expert.linkedinUrl ? (
                  <a
                    href={expert.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--brand-royal)]"
                  >
                    LinkedIn <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span />
                )}
                <Link
                  href={`/book-consultation?expert=${encodeURIComponent(
                    expert.id
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-royal)] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  Request Inquiry
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
