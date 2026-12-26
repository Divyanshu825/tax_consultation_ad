import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { ServiceEnquiryForm } from "@/components/services/ServiceEnquiryForm";
import { getServiceBySlug } from "@/services/platform.service";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };

  return {
    title: service.seoTitle || service.title,
    description: service.seoDescription || service.shortDescription,
  };
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  return (
    <div className="bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all services
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-12">
          {/* Left Content */}
          <div className="lg:col-span-7">
            <span className="inline-block rounded-md bg-secondary-soft px-3 py-1 text-xs font-semibold text-secondary">
              {service.category}
            </span>
            <h1 className="mt-4 font-serif text-3xl font-semibold text-heading sm:text-4xl">
              {service.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-foreground sm:text-lg">
              {service.fullDescription || service.shortDescription}
            </p>

            {service.benefits.length > 0 && (
              <div className="mt-10 rounded-2xl border border-border bg-surface p-6">
                <h2 className="font-serif text-xl font-semibold text-heading">
                  Key Benefits
                </h2>
                <ul className="mt-4 space-y-3">
                  {service.benefits.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 text-sm text-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.process.length > 0 && (
              <div className="mt-8 rounded-2xl border border-border bg-surface p-6">
                <h2 className="font-serif text-xl font-semibold text-heading">
                  How It Works
                </h2>
                <ol className="mt-4 space-y-3">
                  {service.process.map((step, idx) => (
                    <li
                      key={step}
                      className="flex items-start gap-3 text-sm text-foreground"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background font-mono text-xs font-bold text-secondary">
                        {idx + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {service.faqs.length > 0 && (
              <div className="mt-8">
                <h2 className="font-serif text-xl font-semibold text-heading">
                  Frequently Asked Questions
                </h2>
                <div className="mt-4 space-y-3">
                  {service.faqs.map((f) => (
                    <div
                      key={f.question}
                      className="rounded-xl border border-border bg-surface p-5"
                    >
                      <h3 className="text-sm font-semibold text-heading">
                        {f.question}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-foreground">
                        {f.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Enquiry Form */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-heading">
                Enquire About This Service
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-foreground">
                Share your requirement below and our team will reach out with
                structured next steps.
              </p>
              <div className="mt-6">
                <ServiceEnquiryForm
                  serviceTitle={service.title}
                  sourcePage={`/services/${service.slug}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}
