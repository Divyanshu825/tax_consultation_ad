import { Suspense } from "react";
import { connection } from "next/server";
import { CategoriesManagerClient } from "@/components/admin/CategoriesManagerClient";
import { getAdminCategories } from "@/services/blog.service";

async function CategoriesContent() {
  await connection();
  const categories = await getAdminCategories();
  return <CategoriesManagerClient initialCategories={categories} />;
}

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Category &amp; Taxonomy Management
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Create unlimited categories and nested subcategories synced to public
          navigation and blog filters.
        </p>
      </div>
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <CategoriesContent />
      </Suspense>
    </div>
  );
}
