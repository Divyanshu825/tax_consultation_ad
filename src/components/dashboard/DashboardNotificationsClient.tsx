"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Bell, CheckCircle2, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { PlatformNotification } from "@/types/database";

export function DashboardNotificationsClient({
  notifications,
  initialReadIds,
}: {
  notifications: PlatformNotification[];
  initialReadIds: string[];
}) {
  const [readIds, setReadIds] = useState<string[]>(initialReadIds);

  const markRead = async (id: string) => {
    try {
      const res = await fetch("/api/user/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id }),
      });
      if (!res.ok) throw new Error();
      setReadIds((prev) => Array.from(new Set([...prev, id])));
      toast.success("Marked as read");
    } catch {
      toast.error("Failed to mark notification read");
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex items-center gap-2">
        <Bell className="h-5 w-5 text-[var(--brand-royal)]" />
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Notification Center
        </h1>
      </div>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        Platform announcements and important tax/GST circulars.
      </p>

      {notifications.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-sm text-[var(--text-secondary)]">
          No notifications published right now.
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {notifications.map((n) => {
            const isRead = readIds.includes(n.id);
            return (
              <div
                key={n.id}
                className={`rounded-xl border p-4 transition ${
                  isRead
                    ? "border-[var(--border)] bg-[var(--bg-primary)] opacity-80"
                    : "border-[var(--brand-royal)]/40 bg-[var(--brand-royal)]/5"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[var(--brand-royal)]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--brand-royal)]">
                      {n.category}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {formatDate(n.publishedAt || n.createdAt)}
                    </span>
                  </div>
                  {isRead ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-emerald)]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Read
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markRead(n.id)}
                      className="rounded-lg bg-[var(--brand-royal)] px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      Mark as Read
                    </button>
                  )}
                </div>

                <h2 className="mt-2 font-heading text-sm font-bold text-[var(--text-primary)]">
                  {n.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {n.summary}
                </p>

                {n.officialPortalUrl ? (
                  <a
                    href={n.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-royal)] hover:underline"
                  >
                    Official Circular <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
