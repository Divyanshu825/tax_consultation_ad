"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Save, Sliders } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import type { Category } from "@/types/database";

export default function PreferencesPage() {
  const setStoreLang = useUiStore((s) => s.setLanguage);
  const [categories, setCategories] = useState<Category[]>([]);
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [followed, setFollowed] = useState<string[]>([]);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [deadlineReminders, setDeadlineReminders] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/profile").then((r) => r.json()),
      fetch("/api/public/search?q=").catch(() => null),
    ])
      .then(([profileRes]) => {
        const prefs = profileRes?.user?.preferences;
        if (prefs) {
          setLanguage(prefs.language === "hi" ? "hi" : "en");
          setFollowed(prefs.followedCategories || []);
          setEmailAlerts(Boolean(prefs.emailAlerts));
          setDeadlineReminders(Boolean(prefs.deadlineReminders));
        }
      })
      .finally(() => setLoading(false));

    fetch("/api/admin/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.categories) setCategories(d.categories);
      })
      .catch(() => {});
  }, []);

  const toggleCategory = (slug: string) => {
    setFollowed((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: {
            language,
            followedCategories: followed,
            emailAlerts,
            deadlineReminders,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setStoreLang(language);
      toast.success("Reading preferences saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const defaultTopicSlugs =
    categories.length > 0
      ? categories.map((c) => ({ slug: c.slug, name: c.name }))
      : [
          { slug: "income-tax", name: "Income Tax" },
          { slug: "gst", name: "GST" },
          { slug: "general", name: "General Finance" },
        ];

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex items-center gap-2">
        <Sliders className="h-5 w-5 text-[var(--brand-royal)]" />
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Reading &amp; Notification Preferences
        </h1>
      </div>

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-xl bg-[var(--bg-secondary)]" />
      ) : (
        <form onSubmit={handleSave} className="mt-6 space-y-6">
          <div>
            <label className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
              Preferred Content Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as "en" | "hi")}
              className="w-full max-w-xs rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिंदी)</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
              Followed Tax Topics
            </label>
            <div className="flex flex-wrap gap-2">
              {defaultTopicSlugs.map((cat) => {
                const active = followed.includes(cat.slug);
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => toggleCategory(cat.slug)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-[var(--brand-royal)] bg-[var(--brand-royal)] text-white"
                        : "border-[var(--border)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="h-4 w-4 accent-[var(--brand-royal)]"
              />
              Receive regulatory notification alerts
            </label>
            <label className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={deadlineReminders}
                onChange={(e) => setDeadlineReminders(e.target.checked)}
                className="h-4 w-4 accent-[var(--brand-royal)]"
              />
              Show saved filing deadline reminders on dashboard
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-royal)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Preferences"}
          </button>
        </form>
      )}
    </div>
  );
}
