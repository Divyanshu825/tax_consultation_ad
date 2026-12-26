"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2, Send } from "lucide-react";

const schema = z.object({
  fullName: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(7, "Please enter a valid phone number"),
  message: z.string().min(10, "Please describe your requirement (min 10 chars)"),
  website: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function ServiceEnquiryForm({
  serviceTitle,
  sourcePage,
}: {
  serviceTitle: string;
  sourcePage: string;
}) {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          subject: `Service Enquiry: ${serviceTitle}`,
          serviceInterestedIn: serviceTitle,
          sourcePage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to submit enquiry");
        return;
      }

      toast.success("Enquiry submitted successfully!");
      setSubmitted(true);
      reset();
    } catch {
      toast.error("Network error. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-secondary/30 bg-secondary-soft p-6 text-center">
        <p className="font-serif text-lg font-semibold text-heading">
          Thank you for your enquiry
        </p>
        <p className="mt-2 text-sm text-foreground">
          We have received your request regarding{" "}
          <strong>{serviceTitle}</strong> and will get back to you shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-4 text-xs font-semibold text-secondary underline"
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      <div>
        <label className="mb-1.5 block text-xs font-medium text-heading">
          Full Name *
        </label>
        <input
          type="text"
          placeholder="Your full name"
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none transition-colors focus:border-secondary"
          {...register("fullName")}
        />
        {errors.fullName && (
          <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-heading">
            Email *
          </label>
          <input
            type="email"
            placeholder="you@example.com"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none transition-colors focus:border-secondary"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-heading">
            Phone *
          </label>
          <input
            type="tel"
            placeholder="+91 98765 43210"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none transition-colors focus:border-secondary"
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-heading">
          Requirement Details *
        </label>
        <textarea
          rows={4}
          placeholder={`Tell us about your ${serviceTitle} requirement...`}
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none transition-colors focus:border-secondary"
          {...register("message")}
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {isSubmitting ? "Submitting..." : "Request Guidance"}
      </button>
    </form>
  );
}
