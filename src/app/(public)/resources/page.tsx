import type { Metadata } from "next";
import { FolderDown } from "lucide-react";
import { ResourcesClient } from "@/components/compliance/ResourcesClient";
import { getPublicResources } from "@/services/compliance.service";

export const metadata: Metadata = {
  title: "Tax Forms, Excel Templates & Download Center",
  description:
    "Download verified Income Tax checklists, GST reconciliation sheets, TDS forms, and compliance PDF guides.",
};

export default async function ResourcesPage() {
  const resources = await getPublicResources();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 border-b border-[var(--border)] pb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-emerald)]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[var(--brand-emerald)]">
          <FolderDown className="h-3.5 w-3.5" />
          Download Center
        </span>
        <h1 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
          Tax Forms, Excel Workbooks &amp; Checklists
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Download official-format compliance templates and PDF guides curated
          and hosted cleanly via the CMS.
        </p>
      </header>

      <ResourcesClient resources={resources} />
    </div>
  );
}
