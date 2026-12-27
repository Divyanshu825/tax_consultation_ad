"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  CheckCircle2,
  DownloadCloud,
  Globe,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import type { WordPressSyncLog } from "@/types/database";

interface WordPressManagerClientProps {
  initialProvider: string;
  initialBaseUrl: string;
  initialConnected: boolean;
  initialLogs: WordPressSyncLog[];
}

export function WordPressManagerClient({
  initialProvider,
  initialBaseUrl,
  initialConnected,
  initialLogs,
}: WordPressManagerClientProps) {
  const [connected, setConnected] = useState(initialConnected);
  const [logs, setLogs] = useState<WordPressSyncLog[]>(initialLogs);
  const [testing, setTesting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [pushing, setPushing] = useState(false);

  const refreshStatus = async () => {
    const res = await fetch("/api/admin/wordpress");
    if (res.ok) {
      const data = await res.json();
      setConnected(Boolean(data.connection?.ok));
      setLogs(data.logs || []);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/admin/wordpress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test" }),
      });
      const data = await res.json();
      if (data.ok) {
        setConnected(true);
        toast.success("WordPress connection verified!");
      } else {
        setConnected(false);
        toast.error(data.connection?.error || "Connection failed");
      }
    } catch {
      toast.error("Network error testing connection");
    } finally {
      setTesting(false);
    }
  };

  const handleImport = async () => {
    setImporting(true);
    try {
      const res = await fetch("/api/admin/wordpress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Import failed");
        return;
      }
      const s = data.summary;
      toast.success(
        `Imported: ${s.created} created, ${s.updated} updated, ${s.skipped} unchanged.`
      );
      await refreshStatus();
    } catch {
      toast.error("Network error during import");
    } finally {
      setImporting(false);
    }
  };

  const handlePushAll = async () => {
    setPushing(true);
    try {
      const res = await fetch("/api/admin/wordpress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "push_all" }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Push failed");
        return;
      }
      const s = data.summary;
      toast.success(`Pushed ${s.pushed} of ${s.total} local blogs to WordPress!`);
      await refreshStatus();
    } catch {
      toast.error("Network error pushing blogs");
    } finally {
      setPushing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Connection Overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium text-muted-foreground">
            Connection Status
          </p>
          <div className="mt-2 flex items-center gap-2">
            {connected ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-secondary" />
                <span className="font-semibold text-heading">Connected</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-red-500" />
                <span className="font-semibold text-heading">Disconnected</span>
              </>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium text-muted-foreground">
            Active Provider
          </p>
          <p className="mt-2 font-mono text-sm font-semibold uppercase text-heading">
            {initialProvider}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-xs font-medium text-muted-foreground">
            WordPress Site URL
          </p>
          <p className="mt-2 truncate text-sm font-medium text-heading">
            {initialBaseUrl || "Mock Local Provider"}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-5">
        <button
          type="button"
          onClick={handleTest}
          disabled={testing}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-heading hover:border-secondary disabled:opacity-60"
        >
          {testing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4 text-secondary" />
          )}
          Test Connection
        </button>

        <button
          type="button"
          onClick={handleImport}
          disabled={importing}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
        >
          {importing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <DownloadCloud className="h-4 w-4" />
          )}
          Import / Sync Posts from WordPress
        </button>

        <button
          type="button"
          onClick={handlePushAll}
          disabled={pushing}
          className="inline-flex items-center gap-2 rounded-lg border border-secondary bg-secondary/10 px-4 py-2 text-xs font-semibold text-secondary hover:bg-secondary/20 disabled:opacity-60"
        >
          {pushing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Push Local Blogs to WordPress
        </button>

        <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
          <Globe className="h-4 w-4 text-secondary" />
          <span>Webhook: /api/webhooks/wordpress</span>
        </div>
      </div>

      {/* Sync Logs */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <h2 className="font-serif text-lg font-semibold text-heading">
          Recent Synchronization Logs
        </h2>
        {logs.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No synchronization events recorded yet. Click &ldquo;Import / Sync
            Posts from WordPress&rdquo; to run your first sync.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-4 font-semibold">WP Post ID</th>
                  <th className="py-2 pr-4 font-semibold">Direction</th>
                  <th className="py-2 pr-4 font-semibold">Operation</th>
                  <th className="py-2 pr-4 font-semibold">Status</th>
                  <th className="py-2 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-border/60">
                    <td className="py-2.5 pr-4 font-mono text-heading">
                      #{log.wpPostId}
                    </td>
                    <td className="py-2.5 pr-4 text-foreground">
                      {log.direction === "wp_to_tpc"
                        ? "WordPress → TaxPeCharcha"
                        : "TaxPeCharcha → WordPress"}
                    </td>
                    <td className="py-2.5 pr-4 capitalize text-heading">
                      {log.operation}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          log.success
                            ? "bg-secondary-soft text-secondary"
                            : "bg-red-500/10 text-red-600"
                        }`}
                      >
                        {log.success ? "Synced" : "Failed"}
                      </span>
                    </td>
                    <td className="py-2.5 text-muted-foreground">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
