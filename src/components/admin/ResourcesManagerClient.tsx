"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { ExternalLink, FolderOpen, Plus, Trash2, Upload } from "lucide-react";
import type { DownloadResource } from "@/types/database";

export function ResourcesManagerClient({
  initialResources,
}: {
  initialResources: DownloadResource[];
}) {
  const [items, setItems] = useState<DownloadResource[]>(initialResources);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] =
    useState<DownloadResource["category"]>("income-tax");
  const [fileType, setFileType] = useState<DownloadResource["fileType"]>("pdf");
  const [fileUrl, setFileUrl] = useState("");
  const [fileSizeLabel, setFileSizeLabel] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "public/resources");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setFileUrl(data.url);
      setFileSizeLabel(`${Math.max(1, Math.round(file.size / 1024))} KB`);
      toast.success("File uploaded to Firebase Storage");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          fileType,
          fileUrl,
          fileSizeLabel,
          published: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save resource");
      setItems((prev) => [data.resource as DownloadResource, ...prev]);
      setTitle("");
      setDescription("");
      setFileUrl("");
      setFileSizeLabel("");
      toast.success("Downloadable resource published");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this downloadable resource?")) return;
    try {
      const res = await fetch(`/api/admin/resources/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((r) => r.id !== id));
      toast.success("Resource removed");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="space-y-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5"
      >
        <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
          Upload &amp; Register Resource
        </h2>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Resource Title (e.g., ITR Filing Document Checklist) *"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as DownloadResource["category"])
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
          >
            <option value="income-tax">Income Tax</option>
            <option value="gst">GST</option>
            <option value="tds">TDS</option>
            <option value="forms">Tax Forms</option>
            <option value="guides">PDF Guides</option>
          </select>
          <select
            value={fileType}
            onChange={(e) =>
              setFileType(e.target.value as DownloadResource["fileType"])
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs"
          >
            <option value="pdf">PDF</option>
            <option value="xlsx">Excel (XLSX)</option>
            <option value="docx">Word (DOCX)</option>
            <option value="csv">CSV</option>
            <option value="other">Other</option>
          </select>
        </div>

        <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] px-3 py-2.5 text-xs font-semibold text-[var(--brand-royal)] hover:border-[var(--brand-royal)]">
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading file..." : "Upload File to Firebase Storage"}
          <input
            type="file"
            accept=".pdf,.xlsx,.docx,.csv,image/*"
            onChange={handleUploadFile}
            className="hidden"
          />
        </label>

        <input
          required
          type="url"
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          placeholder="Direct Download URL (auto-filled after upload or paste HTTPS URL) *"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <input
          value={fileSizeLabel}
          onChange={(e) => setFileSizeLabel(e.target.value)}
          placeholder="Size label (e.g., 420 KB)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />
        <textarea
          required
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of what taxpayers get inside..."
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none"
        />

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2.5 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Publishing..." : "Publish Resource"}
        </button>
      </form>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-7">
        <div className="mb-4 flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-[var(--brand-royal)]" />
          <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
            Media &amp; Download Library ({items.length})
          </h2>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {items.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-4 py-3 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[var(--brand-royal)]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--brand-royal)]">
                    {r.fileType}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {r.downloads} downloads
                  </span>
                </div>
                <p className="mt-0.5 font-heading text-sm font-bold text-[var(--text-primary)]">
                  {r.title}
                </p>
                <a
                  href={r.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--brand-royal)] hover:underline"
                >
                  Open File <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(r.id)}
                className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
