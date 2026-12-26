"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Edit2, Plus, Trash2, UserCheck } from "lucide-react";
import { slugify } from "@/lib/utils/format";
import type { AuthorProfile } from "@/types/database";

export function AuthorsManagerClient({
  initialAuthors,
}: {
  initialAuthors: AuthorProfile[];
}) {
  const [authors, setAuthors] = useState<AuthorProfile[]>(initialAuthors);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [specialtiesText, setSpecialtiesText] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [isExpert, setIsExpert] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDesignation("");
    setQualifications("");
    setBio("");
    setAvatarUrl("");
    setSpecialtiesText("");
    setLinkedinUrl("");
    setIsExpert(true);
    setFeatured(false);
    setActive(true);
  };

  const startEdit = (a: AuthorProfile) => {
    setEditingId(a.id);
    setName(a.name);
    setDesignation(a.designation);
    setQualifications(a.qualifications);
    setBio(a.bio);
    setAvatarUrl(a.avatarUrl);
    setSpecialtiesText(a.specialties.join(", "));
    setLinkedinUrl(a.linkedinUrl || "");
    setIsExpert(a.isExpert);
    setFeatured(a.featured);
    setActive(a.active);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slugify(name),
        designation: designation.trim(),
        qualifications: qualifications.trim(),
        bio: bio.trim(),
        avatarUrl: avatarUrl.trim(),
        specialties: specialtiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        linkedinUrl: linkedinUrl.trim(),
        twitterUrl: "",
        isExpert,
        featured,
        active,
      };
      const res = await fetch(
        editingId ? `/api/admin/authors/${editingId}` : "/api/admin/authors",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      const saved = data.author as AuthorProfile;
      setAuthors((prev) =>
        editingId
          ? prev.map((x) => (x.id === saved.id ? saved : x))
          : [saved, ...prev]
      );
      toast.success(editingId ? "Author updated" : "Author added");
      resetForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a: AuthorProfile) => {
    if (!window.confirm(`Remove author profile "${a.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/authors/${a.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setAuthors((prev) => prev.filter((x) => x.id !== a.id));
      toast.success("Author deleted");
    } catch {
      toast.error("Failed to delete author");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            {editingId ? "Edit Author / Expert" : "Add Author / Tax Expert"}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-[var(--brand-royal)]"
            >
              Cancel
            </button>
          ) : null}
        </div>

        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full Name (e.g., CA Ananya Verma) *"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <input
          required
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          placeholder="Designation (e.g., Senior Direct Tax Advisor) *"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <input
          value={qualifications}
          onChange={(e) => setQualifications(e.target.value)}
          placeholder="Qualifications (e.g., FCA, LL.B, DISA)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Short professional bio..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <input
          value={specialtiesText}
          onChange={(e) => setSpecialtiesText(e.target.value)}
          placeholder="Specialties (comma-separated, e.g., GST Audits, Capital Gains)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <input
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          placeholder="Avatar Image URL (optional)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <input
          value={linkedinUrl}
          onChange={(e) => setLinkedinUrl(e.target.value)}
          placeholder="LinkedIn URL (optional)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />

        <div className="space-y-1.5 text-xs">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isExpert}
              onChange={(e) => setIsExpert(e.target.checked)}
            />
            List in /experts Consultation Directory
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Featured Advisor
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Active Profile
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Saving..." : editingId ? "Update Profile" : "Add Profile"}
        </button>
      </form>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-7">
        <div className="mb-4 flex items-center gap-2">
          <UserCheck className="h-5 w-5 text-[var(--brand-royal)]" />
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            Authors &amp; Advisors ({authors.length})
          </h2>
        </div>

        {authors.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">
            No authors created yet.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {authors.map((a) => (
              <div
                key={a.id}
                className="flex items-start justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-heading text-sm font-bold text-[var(--text-primary)]">
                    {a.name}
                  </p>
                  <p className="text-xs text-[var(--brand-royal)]">
                    {a.designation} {a.qualifications ? `· ${a.qualifications}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {a.bio}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(a)}
                    className="rounded-lg p-1.5 text-[var(--brand-royal)] hover:bg-[var(--brand-royal)]/10"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(a)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
