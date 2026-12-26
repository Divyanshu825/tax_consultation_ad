"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { MessageSquareText } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { ConsultationLead, ConsultationStatus } from "@/types/database";

const STATUSES: ConsultationStatus[] = ["new", "contacted", "scheduled", "closed"];

export function LeadsManagerClient({
  initialLeads,
}: {
  initialLeads: ConsultationLead[];
}) {
  const [leads, setLeads] = useState<ConsultationLead[]>(initialLeads);

  const updateLead = async (
    id: string,
    patch: { status?: ConsultationStatus; adminNotes?: string }
  ) => {
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (!res.ok) throw new Error();
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
      );
      toast.success("Lead status updated");
    } catch {
      toast.error("Failed to update lead");
    }
  };

  return (
    <div className="space-y-4">
      {leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-secondary)]">
          No consultation inquiries submitted yet.
        </div>
      ) : (
        leads.map((lead) => (
          <div
            key={lead.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <MessageSquareText className="h-4 w-4 text-[var(--brand-royal)]" />
                  <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">
                    {lead.subject}
                  </h3>
                  <span className="rounded bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-bold uppercase">
                    {lead.category}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  From <strong className="text-[var(--text-primary)]">{lead.name}</strong>{" "}
                  ({lead.email} · {lead.phone} · Prefers {lead.preferredContact}) ·{" "}
                  {formatDate(lead.createdAt)}
                </p>
              </div>

              <select
                value={lead.status}
                onChange={(e) =>
                  updateLead(lead.id, {
                    status: e.target.value as ConsultationStatus,
                  })
                }
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-bold uppercase outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <p className="mt-3 rounded-xl bg-[var(--bg-primary)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {lead.message}
            </p>
          </div>
        ))
      )}
    </div>
  );
}
