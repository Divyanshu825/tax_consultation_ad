"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  BellPlus,
  Calendar,
  Check,
  ExternalLink,
  Search,
} from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { TaxCalendarEvent } from "@/types/database";

export function TaxCalendarClient({
  events,
  initialSavedIds,
}: {
  events: TaxCalendarEvent[];
  initialSavedIds: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [financialYear, setFinancialYear] = useState("all");
  const [savedIds, setSavedIds] = useState<string[]>(initialSavedIds);

  const financialYears = useMemo(() => {
    const set = new Set(events.map((e) => e.financialYear).filter(Boolean));
    return Array.from(set);
  }, [events]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (category !== "all" && ev.category !== category) return false;
      if (financialYear !== "all" && ev.financialYear !== financialYear)
        return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        (ev.formName ?? "").toLowerCase().includes(q)
      );
    });
  }, [events, query, category, financialYear]);

  const toggleSaveDeadline = async (eventId: string) => {
    try {
      const res = await fetch("/api/user/deadlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deadlineId: eventId }),
      });
      if (res.status === 401) {
        toast.error("Please sign in to save deadlines to your dashboard.");
        return;
      }
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { saved: boolean };
      setSavedIds((prev) =>
        data.saved
          ? Array.from(new Set([...prev, eventId]))
          : prev.filter((id) => id !== eventId)
      );
      toast.success(
        data.saved
          ? "Saved to your dashboard reminders"
          : "Removed from saved deadlines"
      );
    } catch {
      toast.error("Could not update saved deadlines.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ITR, GSTR-3B, TDS 24Q, advance tax..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none"
          >
            <option value="all">All Tax Categories</option>
            <option value="income-tax">Income Tax</option>
            <option value="gst">GST</option>
            <option value="tds">TDS</option>
            <option value="roc">ROC / MCA</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={financialYear}
            onChange={(e) => setFinancialYear(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none"
          >
            <option value="all">All Financial Years</option>
            {financialYears.map((fy) => (
              <option key={fy} value={fy}>
                FY {fy}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-secondary)]">
          No tax calendar deadlines match your selected filters.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ev) => {
            const isSaved = savedIds.includes(ev.id);
            return (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-royal)]/10 px-2.5 py-0.5 text-xs font-bold text-[var(--brand-royal)]">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(ev.dueDate)}
                    </span>
                    <span className="rounded-md border border-[var(--border)] px-2 py-0.5 text-[11px] font-semibold uppercase text-[var(--text-secondary)]">
                      {ev.category}
                    </span>
                    {ev.formName ? (
                      <span className="rounded-md bg-[var(--brand-emerald)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--brand-emerald)]">
                        {ev.formName}
                      </span>
                    ) : null}
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      FY {ev.financialYear}
                    </span>
                  </div>
                  <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
                    {ev.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {ev.description} · Applicable to:{" "}
                    <strong className="text-[var(--text-primary)]">
                      {ev.applicableTo}
                    </strong>
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {ev.officialPortalUrl ? (
                    <a
                      href={ev.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-royal)]"
                    >
                      Official Portal
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => toggleSaveDeadline(ev.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      isSaved
                        ? "bg-[var(--brand-emerald)]/15 text-[var(--brand-emerald)]"
                        : "bg-[var(--brand-navy)] text-white dark:bg-[var(--brand-royal)]"
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Saved
                      </>
                    ) : (
                      <>
                        <BellPlus className="h-3.5 w-3.5" /> Save Reminder
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
