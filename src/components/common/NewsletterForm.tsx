"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { newsletterSchema } from "@/lib/validations/schemas";
import { useUiStore } from "@/stores/ui-store";
import type { z } from "zod";

type FormValues = z.input<typeof newsletterSchema>;

export function NewsletterForm({ source = "homepage" }: { source?: string }) {
  const language = useUiStore((s) => s.language);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "", name: "", language, source },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await fetch("/api/public/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, language, source }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        toast.error(data.error || "Unable to subscribe.");
        return;
      }
      toast.success(data.message || "Subscribed!");
      setDone(true);
      reset();
    } catch {
      toast.error("Network error. Please try again.");
    }
  };

  if (done) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald/40 bg-emerald-soft p-4 text-sm text-foreground">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald" />
        <span>Thank you! Check your inbox for confirmation or future updates.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          type="text"
          {...register("name")}
          placeholder="Your name (optional)"
          className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none sm:w-44"
        />
        <input
          type="email"
          {...register("email")}
          placeholder="Enter your email address"
          className="h-11 flex-1 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {isSubmitting ? "Joining..." : "Subscribe"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      {errors.email && (
        <p className="text-xs text-red-500">{errors.email.message}</p>
      )}
    </form>
  );
}
