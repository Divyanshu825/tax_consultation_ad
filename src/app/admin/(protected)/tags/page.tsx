import { Suspense } from "react";
import { connection } from "next/server";
import { TagsManagerClient } from "@/components/admin/TagsManagerClient";
import { getAdminTags } from "@/services/blog.service";

async function TagsContent() {
  await connection();
  const tags = await getAdminTags();
  return <TagsManagerClient initialTags={tags} />;
}

export default function AdminTagsPage() {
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
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <TagsContent />
      </Suspense>
    </div>
  );
}
