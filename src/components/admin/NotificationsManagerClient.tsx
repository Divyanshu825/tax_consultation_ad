"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Bell, Plus, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { NotificationCategory, PlatformNotification } from "@/types/database";

export function NotificationsManagerClient({
  initialItems,
}: {
  initialItems: PlatformNotification[];
}) {
  const [items, setItems] = useState<PlatformNotification[]>(initialItems);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<NotificationCategory>("income-tax");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [officialPortalUrl, setOfficialPortalUrl] = useState("");
  const [priority, setPriority] = useState<"normal" | "important" | "urgent">(
    "important"
  );
  const [status, setStatus] = useState<"draft" | "published">("published");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          body: body || summary,
          category,
          referenceNumber,
          officialPortalUrl,
          priority,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish notification");
      setItems((prev) => [data.notification as PlatformNotification, ...prev]);
      setTitle("");
      setSummary("");
      setBody("");
      setReferenceNumber("");
      setOfficialPortalUrl("");
      toast.success("Notification saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this notification?")) return;
    try {
      const res = await fetch(`/api/admin/notifications/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success("Notification deleted");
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
          Publish Circular / Alert
        </h2>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Circular Headline *"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as NotificationCategory)
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
          >
            <option value="income-tax">Income Tax</option>
            <option value="gst">GST</option>
            <option value="cbdt">CBDT</option>
            <option value="cbic">CBIC</option>
            <option value="rbi">RBI</option>
            <option value="platform">Platform</option>
          </select>
          <select
            value={priority}
            onChange={(e) =>
              setPriority(
                e.target.value as "normal" | "important" | "urgent"
              )
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
          >
            <option value="normal">Normal</option>
            <option value="important">Important</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <input
          value={referenceNumber}
          onChange={(e) => setReferenceNumber(e.target.value)}
          placeholder="Circular / Notification No. (e.g., CBDT 04/2025)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <input
          value={officialPortalUrl}
          onChange={(e) => setOfficialPortalUrl(e.target.value)}
          placeholder="Official Portal Link (https://...)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <textarea
          required
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Summary shown in announcement ticker & feed *"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Detailed guidance (optional)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as "draft" | "published")}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
        >
          <option value="published">Publish Immediately</option>
          <option value="draft">Save as Draft</option>
        </select>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Saving..." : "Save Notification"}
        </button>
      </form>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-7">
        <div className="mb-4 flex items-center gap-2">
          <Bell className="h-5 w-5 text-[var(--brand-royal)]" />
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            Published &amp; Draft Notifications ({items.length})
          </h2>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 py-3.5 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-bold uppercase">
                    {item.category}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {formatDate(item.publishedAt || item.createdAt)}
                  </span>
                </div>
                <p className="mt-1 font-heading text-sm font-bold text-[var(--text-primary)]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  {item.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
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
