import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";
import {
  getLiveAppSettings,
  getPublicTaxRules,
} from "@/services/settings.service";

export default async function AdminSettingsPage() {
  const [settings, rules] = await Promise.all([
    getLiveAppSettings(),
    getPublicTaxRules(),
  ]);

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
      <AdminSettingsClient initialSettings={settings} initialRules={rules} />
    </div>
  );
}
