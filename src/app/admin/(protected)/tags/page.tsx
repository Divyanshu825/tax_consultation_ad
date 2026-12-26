import { TagsManagerClient } from "@/components/admin/TagsManagerClient";
import { getAdminTags } from "@/services/blog.service";

export default async function AdminTagsPage() {
  const tags = await getAdminTags();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Tag Management
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Organize tax sections, circulars, and topics for granular discovery.
        </p>
      </div>
      <TagsManagerClient initialTags={tags} />
    </div>
  );
}
