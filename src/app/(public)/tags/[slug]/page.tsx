import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Hash } from "lucide-react";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { getPublicTags, queryPublishedBlogs } from "@/services/blog.service";

interface TagPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `#${slug} Articles`,
    description: `Browse articles tagged with #${slug} on TaxPeCharcha.`,
  };
}

async function TagContent({ params }: TagPageProps) {
  const { slug } = await params;
  const [result, tags] = await Promise.all([
    queryPublishedBlogs({ tagSlug: slug, limit: 24 }),
    getPublicTags(),
  ]);

  const currentTag = tags.find((t) => t.slug === slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[var(--border)] pb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
          <Hash className="h-4 w-4" /> Topic Tag
        </span>
        <h1 className="mt-2 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
          #{currentTag?.name || slug}
        </h1>
        {currentTag?.description ? (
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            {currentTag.description}
          </p>
        ) : null}
      </div>

      {result.items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-12 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No published articles found with tag #{slug}.
          </p>
          <Link
            href="/blog"
            className="mt-4 inline-flex rounded-lg bg-[var(--brand-royal)] px-4 py-2 text-xs font-semibold text-white"
          >
            Browse All Articles
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((blog) => (
            <ArticleCard key={blog.id} blog={blog} variant="standard" />
          ))}
        </div>
      )}
    </div>
  );
}

export default function TagPage(props: TagPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="h-10 w-48 animate-pulse rounded-lg bg-[var(--bg-secondary)]" />
        </div>
      }
    >
      <TagContent params={props.params} />
    </Suspense>
  );
}
