"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarClock } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { TaxCalendarEvent } from "@/types/database";

const TABS = [
  { key: "all", label: "All Statutory" },
  { key: "income-tax", label: "Income Tax" },
  { key: "gst", label: "GST" },
  { key: "tds", label: "TDS" },
] as const;

export function InteractiveDeadlinesStrip({
  events,
}: {
  events: TaxCalendarEvent[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");

  const filtered =
    tab === "all" ? events : events.filter((e) => e.category === tab);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-sm px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                tab === t.key
                  ? "bg-navy text-[#F7F6F2] dark:bg-primary"
                  : "text-muted-foreground hover:bg-background-elevated hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <Link
          href="/tax-calendar"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary hover:underline"
        >
          Full Schedule <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          No upcoming deadlines published in this category yet. Administrators can
          add verified compliance dates via{" "}
          <Link href="/admin/calendar" className="font-semibold text-primary underline">
            Tax Calendar CMS
          </Link>
          .
        </div>
      ) : (
        <div className="divide-y divide-border border-t border-b border-border bg-surface">
          {filtered.slice(0, 6).map((ev) => (
            <div
              key={ev.id}
              className="group grid gap-4 px-4 py-5 transition-colors hover:bg-background/70 sm:grid-cols-12 sm:items-center sm:px-6"
            >
              {/* Date Rail */}
              <div className="flex items-center gap-3 sm:col-span-3">
                <CalendarClock className="h-4 w-4 shrink-0 text-emerald" />
                <div>
                  <p className="font-mono text-xs font-bold text-foreground tabular-nums">
                    {formatDate(ev.dueDate)}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                    {ev.category} {ev.formName ? `· ${ev.formName}` : ""}
                  </p>
                </div>
              </div>

              {/* Compliance Title & Details */}
              <div className="sm:col-span-6">
                <h3 className="font-heading text-sm font-bold text-foreground group-hover:text-primary sm:text-base">
                  {ev.title}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                  {ev.description}
                </p>
              </div>

              {/* Applicability & Official Portal */}
              <div className="flex items-center justify-between gap-3 sm:col-span-3 sm:justify-end">
                <span className="truncate font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {ev.applicableTo}
                </span>
                {ev.officialPortalUrl ? (
                  <a
                    href={ev.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground hover:border-primary hover:text-primary"
                  >
                    Portal <ArrowUpRight className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
