"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, Info, Send } from "lucide-react";
import type { AuthorProfile } from "@/types/database";

export function ConsultationFormClient({
  experts,
  preselectedExpertId,
}: {
  experts: AuthorProfile[];
  preselectedExpertId?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("income-tax");
  const [expertId, setExpertId] = useState(preselectedExpertId ?? "");
  const [preferredContact, setPreferredContact] = useState<
    "email" | "phone" | "whatsapp"
  >("email");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const matchedExpert = experts.find((ex) => ex.id === expertId);

    try {
      const res = await fetch("/api/public/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          category,
          expertId: matchedExpert?.id,
          expertName: matchedExpert?.name,
          preferredContact,
          subject,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to submit consultation inquiry.");
      }

      setSubmittedId(data.leadId || "submitted");
      toast.success("Consultation inquiry submitted successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit inquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="rounded-2xl border border-[var(--brand-emerald)]/35 bg-[var(--brand-emerald)]/10 p-8">
        <CheckCircle2 className="h-8 w-8 text-[var(--brand-emerald)]" />
        <h2 className="mt-4 font-heading text-2xl font-bold text-[var(--text-primary)]">
          Inquiry Logged (Ref: {submittedId})
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Your consultation request has been securely recorded for our team. A
          coordinator reviews inquiries manually and reaches out via{" "}
          <strong className="text-[var(--text-primary)]">
            {preferredContact}
          </strong>{" "}
          to confirm scope, fees, and a mutually convenient time slot.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedId(null);
            setSubject("");
            setMessage("");
          }}
          className="mt-5 rounded-xl bg-[var(--brand-royal)] px-4 py-2 text-xs font-semibold text-white"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8"
    >
      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--brand-royal)]/25 bg-[var(--brand-royal)]/5 p-3.5 text-xs text-[var(--text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-royal)]" />
        <span>
          Submitting this form logs an inquiry request rather than an instant
          automated slot booking. Our team contacts you within 1 business day to
          schedule your consultation.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Full Name *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Email Address *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Phone / WhatsApp Number *
          </label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Preferred Contact Method
          </label>
          <select
            value={preferredContact}
            onChange={(e) =>
              setPreferredContact(
                e.target.value as "email" | "phone" | "whatsapp"
              )
            }
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none"
          >
            <option value="email">Email</option>
            <option value="phone">Phone Call</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Consultation Topic *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none"
          >
            <option value="income-tax">Income Tax / ITR Filing &amp; Notice</option>
            <option value="gst">GST Registration, Return &amp; ITC</option>
            <option value="business-setup">Startup / MSME Compliance</option>
            <option value="capital-gains">Capital Gains &amp; NRI Taxation</option>
            <option value="tds">TDS Compliance</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Preferred Specialist (Optional)
          </label>
          <select
            value={expertId}
            onChange={(e) => setExpertId(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none"
          >
            <option value="">Assign best available specialist</option>
            {experts.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} — {ex.designation}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
          Subject *
        </label>
        <input
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g., Capital gains reporting for FY 2025-26 property sale"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
          Case Summary *
        </label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Briefly describe your tax situation, assessment year, and questions..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-royal)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Submitting..." : "Submit Consultation Inquiry"}
      </button>
    </form>
  );
}
