import { CategoriesManagerClient } from "@/components/admin/CategoriesManagerClient";
import { getAdminCategories } from "@/services/blog.service";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();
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
      <CategoriesManagerClient initialCategories={categories} />
    </div>
  );
}
