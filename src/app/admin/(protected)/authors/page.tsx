import { AuthorsManagerClient } from "@/components/admin/AuthorsManagerClient";
import { getAdminAuthors } from "@/services/blog.service";

export default async function AdminAuthorsPage() {
  const authors = await getAdminAuthors();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Authors &amp; Tax Experts
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Manage editorial bylines and vetted practitioner listings shown on{" "}
          <code>/experts</code>.
        </p>
      </div>
      <AuthorsManagerClient initialAuthors={authors} />
    </div>
  );
}
