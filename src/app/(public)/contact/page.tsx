import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactFormClient } from "@/components/contact/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with TaxPeCharcha for Income Tax, GST, and business compliance enquiries.",
};

export default function ContactPage() {
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
            Contact Us
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-heading sm:text-5xl">
            Let&apos;s make your compliance journey simpler.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground">
            Have a question about Income Tax, GST, TDS, or business
            registrations? Send us your enquiry and we&apos;ll respond promptly.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="font-serif text-xl font-semibold text-heading">
                Contact Information
              </h2>
              <div className="mt-5 space-y-4 text-sm text-foreground">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  <div>
                    <p className="text-xs font-semibold text-heading">Email</p>
                    <p>contact@taxpecharcha.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  <div>
                    <p className="text-xs font-semibold text-heading">Phone</p>
                    <p>+91 98765 43210</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  <div>
                    <p className="text-xs font-semibold text-heading">Office</p>
                    <p>New Delhi, India</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-heading">
                Send an Enquiry
              </h2>
              <p className="mt-1.5 text-sm text-foreground">
                Fill out the form below with your details.
              </p>
              <div className="mt-6">
                <ContactFormClient />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
