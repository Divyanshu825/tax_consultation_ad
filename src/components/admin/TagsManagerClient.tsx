"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Hash, Plus, Trash2 } from "lucide-react";
import { slugify } from "@/lib/utils/format";
import type { Tag } from "@/types/database";

export function TagsManagerClient({ initialTags }: { initialTags: Tag[] }) {
  const [tags, setTags] = useState<Tag[]>(initialTags);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: slugify(name),
          description: description.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create tag");
      setTags((prev) => [...prev, data.tag as Tag]);
      setName("");
      setDescription("");
      toast.success("Tag created");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tag: Tag) => {
    if (!window.confirm(`Delete tag "#${tag.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/tags/${tag.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setTags((prev) => prev.filter((t) => t.id !== tag.id));
      toast.success("Tag deleted");
    } catch {
      toast.error("Failed to delete tag");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-4"
      >
        <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
          Add New Tag
        </h2>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Section 80C"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
        />
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional tag description"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Creating..." : "Create Tag"}
        </button>
      </form>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-8">
        <div className="mb-4 flex items-center gap-2">
          <Hash className="h-5 w-5 text-[var(--brand-royal)]" />
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            Tags ({tags.length})
          </h2>
        </div>

        {tags.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">No tags yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
              >
                <span className="font-semibold text-[var(--text-primary)]">
                  #{tag.name}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(tag)}
                  className="text-rose-500 hover:opacity-75"
                  title="Delete tag"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
