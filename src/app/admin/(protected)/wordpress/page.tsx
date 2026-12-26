import { Suspense } from "react";
import { connection } from "next/server";
import { WordPressManagerClient } from "@/components/admin/WordPressManagerClient";
import { wordpressClient } from "@/lib/wordpress/wordpress.client";
import { getWordPressConfig } from "@/lib/wordpress/wordpress.config";
import { getWpSyncLogs } from "@/lib/wordpress/wordpress.sync";

async function WordPressContent() {
  await connection();
  const cfg = getWordPressConfig();
  const [conn, logs] = await Promise.all([
    wordpressClient.testConnection().catch(() => ({ ok: false })),
    getWpSyncLogs(30),
  ]);

  return (
    <WordPressManagerClient
      initialProvider={cfg.provider}
      initialBaseUrl={cfg.baseUrl}
      initialConnected={Boolean(conn.ok)}
      initialLogs={logs}
    />
  );
}

export default function AdminWordPressPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          WordPress Integration
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Two-way synchronization between external WordPress CMS and
          TaxPeCharcha Firestore.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-48 rounded-xl border border-border bg-surface" />
        }
      >
        <WordPressContent />
      </Suspense>
    </div>
  );
}
