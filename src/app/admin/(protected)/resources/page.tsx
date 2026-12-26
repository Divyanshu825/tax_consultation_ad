import { ResourcesManagerClient } from "@/components/admin/ResourcesManagerClient";
import { getAdminResources } from "@/services/compliance.service";

export default async function AdminResourcesPage() {
  const resources = await getAdminResources();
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
      <ResourcesManagerClient initialResources={resources} />
    </div>
  );
}
