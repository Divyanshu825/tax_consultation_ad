import { Suspense } from "react";
import { connection } from "next/server";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import {
  getLiveAppSettings,
  getPublicTaxRules,
} from "@/services/settings.service";

async function SettingsContent() {
  await connection();
  const [settings, rules] = await Promise.all([
    getLiveAppSettings(),
    getPublicTaxRules(),
  ]);
  return <AdminSettingsClient initialSettings={settings} initialRules={rules} />;
}

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          CMS Settings, Navigation, Sections &amp; Tax Rules
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Control homepage section visibility and ordering, dynamic navigation
          links, SEO defaults, and versioned calculator slabs without touching
          code.
        </p>
      </div>
      <Suspense fallback={<div className="h-48 rounded-xl border border-border bg-surface" />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
