"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { TaxCalendarEvent } from "@/types/database";

export function CalendarManagerClient({
  initialEvents,
}: {
  initialEvents: TaxCalendarEvent[];
}) {
  const [events, setEvents] = useState<TaxCalendarEvent[]>(initialEvents);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] =
    useState<TaxCalendarEvent["category"]>("income-tax");
  const [formName, setFormName] = useState("");
  const [applicableTo, setApplicableTo] = useState("");
  const [financialYear, setFinancialYear] = useState("2025-26");
  const [dueDate, setDueDate] = useState("");
  const [officialPortalUrl, setOfficialPortalUrl] = useState(
    "https://www.incometax.gov.in/"
  );
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          formName,
          applicableTo,
          financialYear,
          dueDate,
          officialPortalUrl,
          published: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save due date");
      setEvents((prev) =>
        [...prev, data.event as TaxCalendarEvent].sort((a, b) =>
          a.dueDate.localeCompare(b.dueDate)
        )
      );
      setTitle("");
      setDescription("");
      setFormName("");
      toast.success("Deadline added to tax calendar");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this deadline from the Tax Calendar?")) return;
    try {
      const res = await fetch(`/api/admin/calendar/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setEvents((prev) => prev.filter((e) => e.id !== id));
      toast.success("Deadline removed");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="space-y-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5"
      >
        <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
          Add Compliance Due Date
        </h2>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Due Date Title (e.g., ITR Filing Non-Audit AY 2026-27) *"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as TaxCalendarEvent["category"])
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
          >
            <option value="income-tax">Income Tax</option>
            <option value="gst">GST</option>
            <option value="tds">TDS</option>
            <option value="roc">ROC</option>
            <option value="other">Other</option>
          </select>
          <input
            required
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <input
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="Form (e.g., GSTR-3B / ITR-1)"
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
          />
          <input
            required
            value={financialYear}
            onChange={(e) => setFinancialYear(e.target.value)}
            placeholder="FY 2025-26"
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
          />
        </div>

        <input
          required
          value={applicableTo}
          onChange={(e) => setApplicableTo(e.target.value)}
          placeholder="Applicable To (e.g., Salaried / Individuals / Regular Taxpayers) *"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <input
          value={officialPortalUrl}
          onChange={(e) => setOfficialPortalUrl(e.target.value)}
          placeholder="Official Portal URL"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Notes / penalty details"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Saving..." : "Add Due Date"}
        </button>
      </form>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-7">
        <div className="mb-4 flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-[var(--brand-royal)]" />
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            Scheduled Deadlines ({events.length})
          </h2>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="flex items-center justify-between gap-4 py-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--brand-royal)]">
                    {formatDate(ev.dueDate)}
                  </span>
                  <span className="rounded bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-bold uppercase">
                    {ev.category}
                  </span>
                </div>
                <p className="mt-0.5 font-heading text-sm font-bold text-[var(--text-primary)]">
                  {ev.title}
                </p>
                <p className="text-[var(--text-secondary)]">
                  {ev.applicableTo} · FY {ev.financialYear}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(ev.id)}
                className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
