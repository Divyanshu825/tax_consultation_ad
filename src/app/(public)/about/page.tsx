import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Eye, ShieldCheck, Target } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about TaxPeCharcha — our mission, vision, and approach to simplifying Indian tax, GST, and financial compliance.",
};

const CORE_VALUES = [
  {
    title: "Clarity First",
    description:
      "We translate dense statutory provisions into structured, plain-language guidance that business owners can act on.",
  },
  {
    title: "Practical Accuracy",
    description:
      "Every guide and service workflow is grounded in current Indian tax laws and official notifications.",
  },
  {
    title: "Transparency",
    description:
      "No exaggerated claims, no hidden complexity—just honest, dependable compliance support.",
  },
  {
    title: "Continuous Learning",
    description:
      "Tax and GST rules evolve constantly; we keep our knowledge base aligned with each financial year.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="border-b border-border bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
            About TaxPeCharcha
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-heading sm:text-5xl">
            Bringing clarity and confidence to Indian tax &amp; financial
            compliance.
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-relaxed text-foreground sm:text-lg">
            TaxPeCharcha is an Indian tax, GST, and business knowledge platform
            created to help individuals, professionals, and growing enterprises
            understand and manage their statutory obligations without
            confusion.
          </p>
        </div>
      </section>

      {/* Our Story & Why We Exist */}
      <section className="border-b border-border py-16 sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-12 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-heading">
              Our Story
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-foreground sm:text-base">
              Navigating Income Tax, GST, TDS, and business registrations in
              India often feels overwhelming due to fragmented information and
              technical jargon. TaxPeCharcha was established to create a
              dependable, well-structured destination where practical tax
              knowledge meets accessible compliance support.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-heading">
              Why We Exist
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-foreground sm:text-base">
              We exist to bridge the gap between complex statutory frameworks
              and everyday business decisions—so founders, freelancers, and
              salaried taxpayers can focus on growth while staying compliant.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-2xl border border-border bg-background p-8">
            <Target className="h-6 w-6 text-secondary" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-heading">
              Our Mission
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground sm:text-base">
              To simplify Indian tax, GST, and financial compliance through
              clear educational content, structured service workflows, and
              responsive guidance.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-background p-8">
            <Eye className="h-6 w-6 text-accent" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-heading">
              Our Vision
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground sm:text-base">
              To become India&apos;s most trusted digital tax knowledge and
              compliance platform for individuals and modern businesses.
            </p>
          </div>
        </div>
      </section>

      {/* Our Approach & What Makes Us Different */}
      <section className="border-b border-border py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <Compass className="h-6 w-6 text-secondary" />
              <h2 className="mt-4 font-serif text-2xl font-semibold text-heading">
                Our Approach
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-foreground sm:text-base">
                We combine editorial-grade educational articles with structured
                service enquiry workflows. Whether you are reading a guide on
                GST reconciliation or seeking assistance with ITR filing, every
                step is designed for clarity.
              </p>
            </div>
            <div>
              <ShieldCheck className="h-6 w-6 text-secondary" />
              <h2 className="mt-4 font-serif text-2xl font-semibold text-heading">
                What Makes Us Different
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-foreground sm:text-base">
                {[
                  "Plain-language explanations without sacrificing accuracy",
                  "Structured, business-focused compliance checklists",
                  "Transparent communication with zero exaggerated claims",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold text-heading">
            Core Values
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {CORE_VALUES.map((v) => (
              <div
                key={v.title}
                className="rounded-xl border border-border bg-background p-6"
              >
                <h3 className="font-serif text-xl font-semibold text-heading">
                  {v.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 text-primary-foreground sm:py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl font-semibold">
            Ready to simplify your tax &amp; compliance journey?
          </h2>
          <p className="mt-3 text-sm text-primary-foreground/80 sm:text-base">
            Explore our services or reach out with your specific question.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-primary"
            >
              Explore Services
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-primary-foreground/30 px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-foreground/10"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
