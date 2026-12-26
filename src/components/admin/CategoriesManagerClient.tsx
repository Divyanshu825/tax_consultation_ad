"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Edit2, FolderKanban, Plus, Trash2 } from "lucide-react";
import { slugify } from "@/lib/utils/format";
import type { Category } from "@/types/database";

export function CategoriesManagerClient({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const [items, setItems] = useState<Category[]>(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [order, setOrder] = useState(0);
  const [enabled, setEnabled] = useState(true);
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setNameHi("");
    setSlug("");
    setDescription("");
    setParentId("");
    setOrder(items.length);
    setEnabled(true);
    setSeoTitle("");
    setMetaDescription("");
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setNameHi(cat.nameHi || "");
    setSlug(cat.slug);
    setDescription(cat.description);
    setParentId(cat.parentId || "");
    setOrder(cat.order);
    setEnabled(cat.enabled);
    setSeoTitle(cat.seoTitle || "");
    setMetaDescription(cat.metaDescription || "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        nameHi: nameHi.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim(),
        parentId: parentId || null,
        order: Number(order) || 0,
        enabled,
        seoTitle: seoTitle.trim(),
        metaDescription: metaDescription.trim(),
      };

      const res = await fetch(
        editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      const saved = data.category as Category;
      setItems((prev) =>
        editingId
          ? prev.map((c) => (c.id === saved.id ? saved : c))
          : [...prev, saved].sort((a, b) => a.order - b.order)
      );
      toast.success(editingId ? "Category updated" : "Category created");
      resetForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Delete failed");
      setItems((prev) => prev.filter((c) => c.id !== cat.id));
      toast.success("Category deleted");
    } catch {
      toast.error("Failed to delete category");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            {editingId ? "Edit Category" : "New Category"}
          </h2>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-[var(--brand-royal)]"
            >
              Cancel Edit
            </button>
          ) : null}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
            Category Name *
          </label>
          <input
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingId) setSlug(slugify(e.target.value));
            }}
            placeholder="e.g., Income Tax"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Hindi Name
            </label>
            <input
              value={nameHi}
              onChange={(e) => setNameHi(e.target.value)}
              placeholder="आयकर"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              URL Slug
            </label>
            <input
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="income-tax"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Parent Category
            </label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            >
              <option value="">Top-Level Category</option>
              {items
                .filter((c) => c.id !== editingId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Display Order
            </label>
            <input
              type="number"
              min={0}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value) || 0)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
          </div>
        </div>

        <input
          value={seoTitle}
          onChange={(e) => setSeoTitle(e.target.value)}
          placeholder="SEO Title (optional)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
        />
        <input
          value={metaDescription}
          onChange={(e) => setMetaDescription(e.target.value)}
          placeholder="Meta Description (optional)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
        />

        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="accent-[var(--brand-royal)]"
          />
          Visible on public website
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Saving..." : editingId ? "Save Changes" : "Create Category"}
        </button>
      </form>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-7">
        <div className="mb-4 flex items-center gap-2">
          <FolderKanban className="h-5 w-5 text-[var(--brand-royal)]" />
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            Active Categories ({items.length})
          </h2>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {items.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-4 py-3.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-heading text-sm font-bold text-[var(--text-primary)]">
                    {cat.name}
                  </span>
                  <span className="rounded bg-[var(--bg-secondary)] px-2 py-0.5 text-[10px] font-semibold">
                    /{cat.slug}
                  </span>
                  {!cat.enabled ? (
                    <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-500">
                      Hidden
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Order #{cat.order} · {cat.description || "No description"}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="rounded-lg p-1.5 text-[var(--brand-royal)] hover:bg-[var(--brand-royal)]/10"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
