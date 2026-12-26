"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  ArrowDown,
  ArrowUp,
  DatabaseZap,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import type { TaxRuleSet } from "@/types/calculator";
import type {
  AppNavItem,
  AppSettings,
  HomepageSectionConfig,
} from "@/types/database";

export function AdminSettingsClient({
  initialSettings,
  initialRules,
}: {
  initialSettings: AppSettings;
  initialRules: TaxRuleSet[];
}) {
  const [tab, setTab] = useState<"general" | "sections" | "nav" | "taxrules">(
    "general"
  );
  const [settings, setSettings] = useState<AppSettings>(initialSettings);
  const [rules, setRules] = useState<TaxRuleSet[]>(initialRules);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const saveSettings = async () => {
    setSaving(true);
    try {
      const normalizedSections = settings.homepageSections.map((s, idx) => ({
        ...s,
        order: idx + 1,
      }));
      const normalizedNav = settings.navigation.map((n, idx) => ({
        ...n,
        order: idx,
      }));
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          homepageSections: normalizedSections,
          navigation: normalizedNav,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setSettings(data.settings);
      toast.success("Platform settings saved & cache revalidated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleSeedPlatform = async () => {
    if (
      !window.confirm(
        "Run idempotent seed for default Categories (Income Tax, GST, General), Tax Rules, FAQs, and Calendar events without creating duplicates?"
      )
    ) {
      return;
    }
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/settings", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Seed failed");
      toast.success(
        `Seed checked cleanly (created categories: ${data.categoriesCreated ?? 0})`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Seed failed");
    } finally {
      setSeeding(false);
    }
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const next = [...settings.homepageSections];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSettings({ ...settings, homepageSections: next });
  };

  const moveNav = (index: number, delta: -1 | 1) => {
    const next = [...settings.navigation];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSettings({ ...settings, navigation: next });
  };

  const saveTaxRule = async (rule: TaxRuleSet) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/tax-rules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rule),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setRules((prev) =>
        prev.map((r) => (r.id === rule.id ? (data.rule as TaxRuleSet) : r))
      );
      toast.success(`Updated tax rules for FY ${rule.financialYear}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "general", label: "Site, Footer & SEO" },
            { id: "sections", label: "Homepage Sections" },
            { id: "nav", label: "Navigation Menu" },
            { id: "taxrules", label: "Calculator Tax Rules" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? "bg-[var(--brand-royal)] text-white"
                  : "border border-[var(--border)] text-[var(--text-secondary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedPlatform}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-emerald)]"
          >
            <DatabaseZap className="h-3.5 w-3.5 text-[var(--brand-emerald)]" />
            {seeding ? "Seeding..." : "Sync Default Seed"}
          </button>

          {tab !== "taxrules" ? (
            <button
              type="button"
              disabled={saving}
              onClick={saveSettings}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-royal)] px-5 py-2 text-xs font-semibold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          ) : null}
        </div>
      </div>

      {tab === "general" ? (
        <div className="grid gap-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-heading text-sm font-bold text-[var(--text-primary)]">
              Brand &amp; Contact Information
            </h2>
            <input
              value={settings.siteName}
              onChange={(e) =>
                setSettings({ ...settings, siteName: e.target.value })
              }
              placeholder="Site Name"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <input
              value={settings.tagline}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              placeholder="Tagline"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <input
              value={settings.contactEmail}
              onChange={(e) =>
                setSettings({ ...settings, contactEmail: e.target.value })
              }
              placeholder="Contact Email"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <input
              value={settings.contactPhone}
              onChange={(e) =>
                setSettings({ ...settings, contactPhone: e.target.value })
              }
              placeholder="Contact Phone"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={settings.footerAbout}
              onChange={(e) =>
                setSettings({ ...settings, footerAbout: e.target.value })
              }
              placeholder="Footer Description"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <input
              value={settings.copyrightText}
              onChange={(e) =>
                setSettings({ ...settings, copyrightText: e.target.value })
              }
              placeholder="Copyright Notice"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
          </div>

          <div className="space-y-3">
            <h2 className="font-heading text-sm font-bold text-[var(--text-primary)]">
              Global SEO &amp; Social Profiles
            </h2>
            <input
              value={settings.seo.defaultTitle}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seo: { ...settings.seo, defaultTitle: e.target.value },
                })
              }
              placeholder="Default SEO Title"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={settings.seo.defaultDescription}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  seo: { ...settings.seo, defaultDescription: e.target.value },
                })
              }
              placeholder="Default Meta Description"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <input
              value={settings.socialLinks.twitter}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: {
                    ...settings.socialLinks,
                    twitter: e.target.value,
                  },
                })
              }
              placeholder="X / Twitter URL"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <input
              value={settings.socialLinks.linkedin}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: {
                    ...settings.socialLinks,
                    linkedin: e.target.value,
                  },
                })
              }
              placeholder="LinkedIn URL"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <input
              value={settings.socialLinks.youtube}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: {
                    ...settings.socialLinks,
                    youtube: e.target.value,
                  },
                })
              }
              placeholder="YouTube URL"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs"
            />
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={settings.seo.robotsIndex}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, robotsIndex: e.target.checked },
                  })
                }
              />
              Allow search engines to index public routes
            </label>
          </div>
        </div>
      ) : null}

      {tab === "sections" ? (
        <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-heading text-sm font-bold text-[var(--text-primary)]">
            Homepage Section Ordering, Titles &amp; Visibility
          </h2>
          {settings.homepageSections.map(
            (sec: HomepageSectionConfig, idx: number) => (
              <div
                key={sec.id}
                className="grid items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-4 sm:grid-cols-12"
              >
                <div className="flex items-center gap-2 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={(e) => {
                      const next = [...settings.homepageSections];
                      next[idx] = { ...sec, enabled: e.target.checked };
                      setSettings({ ...settings, homepageSections: next });
                    }}
                  />
                  <span className="text-[11px] font-bold uppercase text-[var(--brand-royal)]">
                    {sec.key}
                  </span>
                </div>
                <input
                  value={sec.title}
                  onChange={(e) => {
                    const next = [...settings.homepageSections];
                    next[idx] = { ...sec, title: e.target.value };
                    setSettings({ ...settings, homepageSections: next });
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs sm:col-span-4"
                />
                <input
                  value={sec.subtitle}
                  onChange={(e) => {
                    const next = [...settings.homepageSections];
                    next[idx] = { ...sec, subtitle: e.target.value };
                    setSettings({ ...settings, homepageSections: next });
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs sm:col-span-3"
                />
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={sec.itemLimit}
                  onChange={(e) => {
                    const next = [...settings.homepageSections];
                    next[idx] = {
                      ...sec,
                      itemLimit: Math.max(1, Number(e.target.value) || 3),
                    };
                    setSettings({ ...settings, homepageSections: next });
                  }}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs sm:col-span-1"
                  title="Article limit"
                />
                <div className="flex justify-end gap-1 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    className="rounded-lg border border-[var(--border)] p-1.5"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    className="rounded-lg border border-[var(--border)] p-1.5"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      ) : null}

      {tab === "nav" ? (
        <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-sm font-bold text-[var(--text-primary)]">
              Header Navigation Items
            </h2>
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  navigation: [
                    ...settings.navigation,
                    {
                      id: `nav-${Date.now()}`,
                      label: "New Link",
                      labelHi: "",
                      href: "/blog",
                      order: settings.navigation.length,
                      enabled: true,
                      hasDropdown: false,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--brand-royal)] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Nav Item
            </button>
          </div>

          {settings.navigation.map((item: AppNavItem, idx: number) => (
            <div
              key={item.id}
              className="grid items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-3.5 sm:grid-cols-12"
            >
              <label className="flex items-center gap-2 text-xs sm:col-span-2">
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(e) => {
                    const next = [...settings.navigation];
                    next[idx] = { ...item, enabled: e.target.checked };
                    setSettings({ ...settings, navigation: next });
                  }}
                />
                Enabled
              </label>
              <input
                value={item.label}
                onChange={(e) => {
                  const next = [...settings.navigation];
                  next[idx] = { ...item, label: e.target.value };
                  setSettings({ ...settings, navigation: next });
                }}
                placeholder="English Label"
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs sm:col-span-3"
              />
              <input
                value={item.labelHi || ""}
                onChange={(e) => {
                  const next = [...settings.navigation];
                  next[idx] = { ...item, labelHi: e.target.value };
                  setSettings({ ...settings, navigation: next });
                }}
                placeholder="Hindi Label"
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs sm:col-span-2"
              />
              <input
                value={item.href}
                onChange={(e) => {
                  const next = [...settings.navigation];
                  next[idx] = { ...item, href: e.target.value };
                  setSettings({ ...settings, navigation: next });
                }}
                placeholder="/path or https://..."
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs sm:col-span-3"
              />
              <div className="flex justify-end gap-1 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => moveNav(idx, -1)}
                  className="rounded-lg border border-[var(--border)] p-1.5"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveNav(idx, 1)}
                  className="rounded-lg border border-[var(--border)] p-1.5"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      navigation: settings.navigation.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "taxrules" ? (
        <div className="space-y-5">
          {rules.map((rule, rIdx) => (
            <div
              key={rule.id}
              className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
                    FY {rule.financialYear} (AY {rule.assessmentYear}) · v
                    {rule.version}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {rule.notes}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveTaxRule(rule)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-royal)] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save FY {rule.financialYear} Rules
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                    New Regime Std Ded (₹)
                  </label>
                  <input
                    type="number"
                    value={rule.newRegime.standardDeduction}
                    onChange={(e) => {
                      const next = [...rules];
                      next[rIdx] = {
                        ...rule,
                        newRegime: {
                          ...rule.newRegime,
                          standardDeduction: Number(e.target.value) || 0,
                        },
                      };
                      setRules(next);
                    }}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                    New Regime 87A Limit (₹)
                  </label>
                  <input
                    type="number"
                    value={rule.newRegime.rebateLimit}
                    onChange={(e) => {
                      const next = [...rules];
                      next[rIdx] = {
                        ...rule,
                        newRegime: {
                          ...rule.newRegime,
                          rebateLimit: Number(e.target.value) || 0,
                        },
                      };
                      setRules(next);
                    }}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                    Old Regime Std Ded (₹)
                  </label>
                  <input
                    type="number"
                    value={rule.oldRegime.standardDeduction}
                    onChange={(e) => {
                      const next = [...rules];
                      next[rIdx] = {
                        ...rule,
                        oldRegime: {
                          ...rule.oldRegime,
                          standardDeduction: Number(e.target.value) || 0,
                        },
                      };
                      setRules(next);
                    }}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                    Version Label
                  </label>
                  <input
                    value={rule.version}
                    onChange={(e) => {
                      const next = [...rules];
                      next[rIdx] = { ...rule, version: e.target.value };
                      setRules(next);
                    }}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
