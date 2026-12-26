import { Suspense } from "react";
import { connection } from "next/server";
import { ResourcesManagerClient } from "@/components/admin/ResourcesManagerClient";
import { getAdminResources } from "@/services/compliance.service";

async function ResourcesContent() {
  await connection();
  const resources = await getAdminResources();
  return <ResourcesManagerClient initialResources={resources} />;
}

export default function AdminResourcesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Resources &amp; Media Library
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Upload tax forms, Excel templates, and PDF guides backed by Firebase
          Storage or verified HTTPS file links.
        </p>
      </div>
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <ResourcesContent />
      </Suspense>
    </div>
  );
}
