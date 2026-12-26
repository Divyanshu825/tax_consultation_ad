import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Globe } from "lucide-react";
import { stripHtml } from "@/lib/utils/format";
import { getAdminBlogs } from "@/services/blog.service";
import { getLiveAppSettings } from "@/services/settings.service";

async function SeoContent() {
  await connection();
  const [blogs, settings] = await Promise.all([
    getAdminBlogs(),
    getLiveAppSettings(),
  ]);

  const audited = blogs.map((b) => {
    const titleLen = (b.seo.seoTitle || b.title).trim().length;
    const descLen = (b.seo.metaDescription || b.excerpt).trim().length;
    const hasKw = Boolean(b.seo.focusKeyword?.trim());
    const hasAlt = Boolean(b.coverImageAlt?.trim());
    const words = stripHtml(b.content).split(/\s+/).filter(Boolean).length;

    const issues: string[] = [];
    if (titleLen < 30 || titleLen > 65) issues.push("SEO title length");
    if (descLen < 100 || descLen > 165) issues.push("Meta description length");
    if (!hasKw) issues.push("Missing focus keyword");
    if (!hasAlt && b.coverImage) issues.push("Missing image alt text");
    if (words < 300) issues.push(`Short body (${words}w)`);

    return { blog: b, issues, passed: issues.length === 0 };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
            Sitewide SEO Audit &amp; Metadata
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Transparent audit of article metadata, alt tags, and default
            robots/OpenGraph settings.
          </p>
        </div>

        <Link
          href="/admin/settings"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-royal)]"
        >
          Edit Global SEO Defaults
        </Link>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-xs">
        <div className="flex items-center gap-2 font-heading text-sm font-bold text-[var(--text-primary)]">
          <Globe className="h-4 w-4 text-[var(--brand-royal)]" />
          Global Metadata &amp; Sitemap Endpoints
        </div>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-[var(--text-secondary)]">Default Title</dt>
            <dd className="mt-0.5 font-semibold">{settings.seo.defaultTitle}</dd>
          </div>
          <div>
            <dt className="text-[var(--text-secondary)]">Indexing Mode</dt>
            <dd className="mt-0.5 font-semibold">
              {settings.seo.robotsIndex ? "index, follow" : "noindex"}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--text-secondary)]">Sitemaps</dt>
            <dd className="mt-0.5 font-semibold text-[var(--brand-royal)]">
              <Link href="/sitemap.xml" target="_blank" className="underline">
                /sitemap.xml
              </Link>{" "}
              ·{" "}
              <Link href="/robots.txt" target="_blank" className="underline">
                /robots.txt
              </Link>
            </dd>
          </div>
        </dl>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
              <th className="px-4 py-3 font-semibold">Article</th>
              <th className="px-4 py-3 font-semibold">SEO Status</th>
              <th className="px-4 py-3 font-semibold">Detected Gaps</th>
              <th className="px-4 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {audited.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-10 text-center text-[var(--text-secondary)]"
                >
                  No articles to audit yet.
                </td>
              </tr>
            ) : (
              audited.map(({ blog, issues, passed }) => (
                <tr key={blog.id}>
                  <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                    {blog.title}
                  </td>
                  <td className="px-4 py-3">
                    {passed ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--brand-emerald)]">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Clean
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                        <AlertTriangle className="h-3.5 w-3.5" />{" "}
                        {issues.length} checks
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {issues.length === 0 ? "All checks met" : issues.join(", ")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/blogs/${blog.id}/edit`}
                      className="font-semibold text-[var(--brand-royal)] hover:underline"
                    >
                      Fix in Editor
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminSeoPage() {
  return (
    <Suspense fallback={<div className="h-48 rounded-xl border border-border bg-surface" />}>
      <SeoContent />
    </Suspense>
  );
}
