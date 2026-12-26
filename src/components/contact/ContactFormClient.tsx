"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2, Send } from "lucide-react";

const contactSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(7, "Valid phone number is required"),
  subject: z.string().min(2, "Subject is required"),
  serviceInterestedIn: z.string().min(1, "Please select a service"),
  message: z.string().min(10, "Please enter at least 10 characters"),
  website: z.string().optional(),
});

type ContactValues = z.infer<typeof contactSchema>;

const SERVICE_OPTIONS = [
  "Income Tax Consultation",
  "GST Registration & Compliance",
  "GST Return Filing",
  "Income Tax Return Filing",
  "Business Tax Advisory",
  "TDS Compliance",
  "General Enquiry",
];

export function ContactFormClient() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      serviceInterestedIn: "Income Tax Consultation",
    },
  });

  const onSubmit = async (values: ContactValues) => {
    try {
      const res = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          sourcePage: "/contact",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to send message");
        return;
      }
      toast.success("Your enquiry has been received!");
      setSubmitted(true);
      reset();
    } catch {
      toast.error("Network error. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-secondary/30 bg-secondary-soft p-8 text-center">
        <h3 className="font-serif text-2xl font-semibold text-heading">
          Enquiry Received
        </h3>
        <p className="mt-2 text-sm text-foreground">
          Thank you for contacting TaxPeCharcha. Our team will review your
          message and respond shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-5 text-xs font-semibold text-secondary underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-heading">
            Full Name *
          </label>
          <input
            type="text"
            placeholder="Your full name"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
            {...register("fullName")}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-heading">
            Email Address *
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-heading">
            Phone Number *
          </label>
          <input
            type="tel"
            placeholder="+91 98765 43210"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-heading">
            Service Interested In *
          </label>
          <select
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
            {...register("serviceInterestedIn")}
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-heading">
          Subject *
        </label>
        <input
          type="text"
          placeholder="Brief subject of your enquiry"
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
          {...register("subject")}
        />
        {errors.subject && (
          <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-heading">
          Message *
        </label>
        <textarea
          rows={5}
          placeholder="Share your tax, GST, or compliance requirement..."
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
          {...register("message")}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {isSubmitting ? "Sending..." : "Submit Enquiry"}
      </button>
    </form>
  );
}
