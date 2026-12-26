import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { getPublishedServices } from "@/services/platform.service";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore TaxPeCharcha services across Income Tax, GST registration & filing, TDS compliance, and business tax advisory.",
};

async function ServicesListContent() {
  await connection();
  const services = await getPublishedServices();

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-secondary/60 hover:shadow-sm"
              >
                <div>
                  {service.coverImage && (
                    <div className="relative h-44 w-full overflow-hidden border-b border-border">
                      <img
                        src={service.coverImage}
                        alt={service.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <span className="inline-block rounded-md bg-secondary-soft px-2.5 py-1 text-[11px] font-semibold text-secondary">
                      {service.category || "Compliance"}
                    </span>
                    <h2 className="mt-4 font-serif text-2xl font-semibold text-heading group-hover:text-secondary">
                      {service.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-foreground">
                      {service.shortDescription}
                    </p>

                    {service.benefits.length > 0 && (
                      <ul className="mt-5 space-y-2 border-t border-border pt-4 text-xs text-foreground">
                        {service.benefits.slice(0, 3).map((b) => (
                          <li key={b} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="mx-6 mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary">
                  View service details
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
  );
}

export default function ServicesPage() {
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
            Our Services
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-heading sm:text-5xl">
            Tax, GST &amp; Financial Compliance Services
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
            Structured guidance and compliance support tailored for Indian
            individuals, professionals, startups, and MSMEs.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<div className="h-64 rounded-2xl border border-border bg-surface" />}>
            <ServicesListContent />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
