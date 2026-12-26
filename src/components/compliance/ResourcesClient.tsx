"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Download, FileSpreadsheet, FileText, Search } from "lucide-react";
import type { DownloadResource } from "@/types/database";

export function ResourcesClient({
  resources,
}: {
  resources: DownloadResource[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(resources.map((r) => [r.id, r.downloads]))
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((res) => {
      if (category !== "all" && res.category !== category) return false;
      if (!q) return true;
      return (
        res.title.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q)
      );
    });
  }, [resources, query, category]);

  const handleDownload = async (item: DownloadResource) => {
    if (!item.fileUrl) {
      toast.error("This resource file is currently unavailable.");
      return;
    }

    try {
      const res = await fetch(`/api/public/resources/${item.id}/download`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data.fileUrl) {
        throw new Error(data.error || "File unavailable.");
      }
      setCounts((prev) => ({
        ...prev,
        [item.id]: (prev[item.id] ?? item.downloads) + 1,
      }));
      window.open(data.fileUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Download unavailable."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Form 16 checklist, HRA sheet, GST reconciliation..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] py-2 pl-9 pr-3 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none"
        >
          <option value="all">All Categories</option>
          <option value="income-tax">Income Tax</option>
          <option value="gst">GST</option>
          <option value="tds">TDS</option>
          <option value="forms">Forms</option>
          <option value="guides">Guides</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center text-sm text-[var(--text-secondary)]">
          {resources.length === 0
            ? "No downloadable templates or tax forms have been uploaded in the Admin Resource Library yet."
            : "No resources match your search."}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const hasFile = Boolean(item.fileUrl && item.fileUrl.trim());
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-[var(--brand-royal)]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[var(--brand-royal)]">
                      {item.fileType.toUpperCase()}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {(counts[item.id] ?? item.downloads).toLocaleString()}{" "}
                      downloads
                    </span>
                  </div>
                  <div className="mt-3 flex items-start gap-2.5">
                    {item.fileType === "xlsx" || item.fileType === "csv" ? (
                      <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-emerald)]" />
                    ) : (
                      <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-royal)]" />
                    )}
                    <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
                      {item.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--border)] pt-4">
                  {hasFile ? (
                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download {item.fileSizeLabel ? `(${item.fileSizeLabel})` : ""}
                    </button>
                  ) : (
                    <span className="inline-flex w-full items-center justify-center rounded-xl border border-dashed border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]">
                      File Currently Unavailable
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
