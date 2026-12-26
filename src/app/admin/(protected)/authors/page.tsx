import { Suspense } from "react";
import { connection } from "next/server";
import { AuthorsManagerClient } from "@/components/admin/AuthorsManagerClient";
import { getAdminAuthors } from "@/services/blog.service";

async function AuthorsContent() {
  await connection();
  const authors = await getAdminAuthors();
  return <AuthorsManagerClient initialAuthors={authors} />;
}

export default function AdminAuthorsPage() {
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
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <AuthorsContent />
      </Suspense>
    </div>
  );
}
