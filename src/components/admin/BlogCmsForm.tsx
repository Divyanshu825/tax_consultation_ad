"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  CalendarClock,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import { SeoAnalyzerPanel } from "@/components/admin/SeoAnalyzerPanel";
import { TiptapStudioEditor } from "@/components/admin/TiptapStudioEditor";
import { slugify } from "@/lib/utils/format";
import type {
  AuthorProfile,
  Blog,
  Category,
  OfficialCitation,
  Tag,
} from "@/types/database";

interface BlogCmsFormProps {
  initialBlog?: Blog | null;
  categories: Category[];
  tags: Tag[];
  authors: AuthorProfile[];
  existingLinks?: Array<{ title: string; slug: string }>;
}

export function BlogCmsForm({
  initialBlog,
  categories,
  tags,
  authors,
  existingLinks = [],
}: BlogCmsFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialBlog?.id);

  const [title, setTitle] = useState(initialBlog?.title ?? "");
  const [titleHi, setTitleHi] = useState(initialBlog?.titleHi ?? "");
  const [slug, setSlug] = useState(initialBlog?.slug ?? "");
  const [subtitle, setSubtitle] = useState(initialBlog?.subtitle ?? "");
  const [excerpt, setExcerpt] = useState(initialBlog?.excerpt ?? "");
  const [excerptHi, setExcerptHi] = useState(initialBlog?.excerptHi ?? "");
  const [content, setContent] = useState(
    initialBlog?.content ?? "<h2>Overview</h2><p>Start writing...</p>"
  );
  const [contentHi, setContentHi] = useState(initialBlog?.contentHi ?? "");
  const [activeLangTab, setActiveLangTab] = useState<"en" | "hi">("en");
  const [language, setLanguage] = useState<"en" | "hi" | "bilingual">(
    initialBlog?.language ?? "en"
  );

  const [categoryId, setCategoryId] = useState(
    initialBlog?.categoryId ?? categories[0]?.id ?? ""
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialBlog?.tags ?? []
  );
  const [tagInput, setTagInput] = useState("");
  const [authorId, setAuthorId] = useState(
    initialBlog?.authorId ?? authors[0]?.id ?? ""
  );

  const [coverImage, setCoverImage] = useState(initialBlog?.coverImage ?? "");
  const [coverImageAlt, setCoverImageAlt] = useState(
    initialBlog?.coverImageAlt ?? ""
  );
  const [financialYear, setFinancialYear] = useState(
    initialBlog?.financialYear ?? "2025-26"
  );
  const [assessmentYear, setAssessmentYear] = useState(
    initialBlog?.assessmentYear ?? "2026-27"
  );
  const [effectiveDate, setEffectiveDate] = useState(
    initialBlog?.effectiveDate ?? ""
  );

  const [aiSummary, setAiSummary] = useState(initialBlog?.aiSummary ?? "");
  const [keyTakeaways, setKeyTakeaways] = useState<string[]>(
    initialBlog?.keyTakeaways ?? [""]
  );
  const [citations, setCitations] = useState<OfficialCitation[]>(
    initialBlog?.officialCitations ?? []
  );

  const [status, setStatus] = useState<Blog["status"]>(
    initialBlog?.status ?? "draft"
  );
  const [scheduledFor, setScheduledFor] = useState(
    initialBlog?.scheduledFor ?? ""
  );
  const [featured, setFeatured] = useState(initialBlog?.featured ?? false);
  const [trending, setTrending] = useState(initialBlog?.trending ?? false);
  const [syncToWordPress, setSyncToWordPress] = useState(
    initialBlog
      ? initialBlog.contentSource === "wordpress" || Boolean(initialBlog.wpPostId)
      : true
  );

  const [seoTitle, setSeoTitle] = useState(initialBlog?.seo.seoTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(
    initialBlog?.seo.metaDescription ?? ""
  );
  const [focusKeyword, setFocusKeyword] = useState(
    initialBlog?.seo.focusKeyword ?? ""
  );
  const [canonicalUrl, setCanonicalUrl] = useState(
    initialBlog?.seo.canonicalUrl ?? ""
  );
  const [ogImage, setOgImage] = useState(initialBlog?.seo.ogImage ?? "");
  const [noIndex, setNoIndex] = useState(initialBlog?.seo.noIndex ?? false);
  const [schemaType, setSchemaType] = useState<"Article" | "NewsArticle" | "HowTo">(
    initialBlog?.seo.schemaType ?? "Article"
  );

  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string | null>(null);

  // Local draft autosave to prevent accidental work loss
  useEffect(() => {
    const key = `taxpe_draft_${initialBlog?.id ?? "new"}`;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          key,
          JSON.stringify({ title, excerpt, content, savedAt: Date.now() })
        );
        setAutosaveStatus("Draft backup saved locally");
      } catch {
        // ignore quota errors
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [initialBlog?.id, title, excerpt, content]);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "public/covers");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
      setCoverImage(data.url);
      if (!coverImageAlt) setCoverImageAlt(title || file.name);
      toast.success("Cover image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingCover(false);
    }
  };

  const toggleTagName = (tagName: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagName)
        ? prev.filter((t) => t !== tagName)
        : [...prev, tagName]
    );
  };

  const addTagsFromString = (raw: string) => {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 40);

    if (parts.length === 0) {
      setTagInput("");
      return;
    }

    setSelectedTags((prev) => {
      const next = [...prev];
      for (const part of parts) {
        const exists = next.some(
          (t) => t.toLowerCase() === part.toLowerCase()
        );
        if (!exists) next.push(part);
      }
      return next;
    });
    setTagInput("");
  };

  const removeTag = (tagName: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tagName));
  };

  const submitBlog = async (overrideStatus?: Blog["status"]) => {
    const finalStatus = overrideStatus ?? status;
    if (!title.trim() || excerpt.trim().length < 10) {
      toast.error("Please provide a title and an excerpt (at least 10 characters).");
      return;
    }
    if (!categoryId) {
      toast.error("Please select or create a category first.");
      return;
    }

    setSaving(true);
    try {
      const tagIds = tags
        .filter((t) => selectedTags.includes(t.name))
        .map((t) => t.id);

      const payload = {
        title: title.trim(),
        titleHi: titleHi.trim(),
        slug: slug.trim() || slugify(title),
        subtitle: subtitle.trim(),
        excerpt: excerpt.trim(),
        excerptHi: excerptHi.trim(),
        content,
        contentHi,
        keyTakeaways: keyTakeaways.map((k) => k.trim()).filter(Boolean),
        aiSummary: aiSummary.trim(),
        coverImage: coverImage.trim(),
        coverImageAlt: coverImageAlt.trim(),
        categoryId,
        tagIds,
        tags: selectedTags,
        authorId,
        language,
        financialYear: financialYear.trim(),
        assessmentYear: assessmentYear.trim(),
        effectiveDate: effectiveDate.trim(),
        officialCitations: citations.filter(
          (c) => c.title.trim() && c.url.trim()
        ),
        status: finalStatus,
        featured,
        trending,
        syncToWordPress,
        scheduledFor:
          finalStatus === "scheduled" && scheduledFor
            ? new Date(scheduledFor).toISOString()
            : null,
        seo: {
          seoTitle: seoTitle.trim(),
          metaDescription: metaDescription.trim(),
          focusKeyword: focusKeyword.trim(),
          canonicalUrl: canonicalUrl.trim(),
          ogImage: ogImage.trim(),
          noIndex,
          schemaType,
        },
      };

      const url = isEditing
        ? `/api/admin/blogs/${initialBlog!.id}`
        : "/api/admin/blogs";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not save article.");
      }

      toast.success(
        finalStatus === "published"
          ? "Article published!"
          : finalStatus === "scheduled"
          ? "Article scheduled!"
          : "Draft saved!"
      );
      router.push("/admin/blogs");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div>
          <h1 className="font-heading text-xl font-extrabold text-[var(--text-primary)]">
            {isEditing ? "Edit Article" : "Compose New Tax Article"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            {autosaveStatus || "TipTap Studio + Bilingual & SEO Optimizer"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => submitBlog("draft")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--brand-royal)] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => submitBlog("published")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-royal)] px-5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Publish Article"}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Editorial Column */}
        <div className="space-y-6 lg:col-span-8">
          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex items-center justify-between">
              <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveLangTab("en")}
                  className={`rounded-md px-3 py-1 ${
                    activeLangTab === "en"
                      ? "bg-[var(--brand-royal)] text-white"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  English Content
                </button>
                <button
                  type="button"
                  onClick={() => setActiveLangTab("hi")}
                  className={`rounded-md px-3 py-1 ${
                    activeLangTab === "hi"
                      ? "bg-[var(--brand-royal)] text-white"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  Hindi Translation (Optional)
                </button>
              </div>
              <select
                value={language}
                onChange={(e) =>
                  setLanguage(e.target.value as "en" | "hi" | "bilingual")
                }
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-semibold outline-none"
              >
                <option value="en">Language: English</option>
                <option value="hi">Language: Hindi</option>
                <option value="bilingual">Language: Bilingual</option>
              </select>
            </div>

            {activeLangTab === "en" ? (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Article Title *
                  </label>
                  <input
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!isEditing && !slug) {
                        setSlug(slugify(e.target.value));
                      }
                    }}
                    placeholder="e.g., Income Tax Slabs FY 2025-26: New vs Old Regime Analysis"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-2.5 font-heading text-base font-bold outline-none focus:border-[var(--brand-royal)]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                      URL Slug
                    </label>
                    <input
                      value={slug}
                      onChange={(e) => setSlug(slugify(e.target.value))}
                      placeholder="income-tax-slabs-fy-2025-26"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none focus:border-[var(--brand-royal)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                      Subtitle (Optional)
                    </label>
                    <input
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="Concise editorial deck line"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none focus:border-[var(--brand-royal)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Short Description / Excerpt *
                  </label>
                  <textarea
                    rows={2}
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="1-2 sentence summary shown on article cards and search snippets..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Rich Article Body *
                  </label>
                  <TiptapStudioEditor value={content} onChange={setContent} />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Hindi Title (शीर्षक)
                  </label>
                  <input
                    value={titleHi}
                    onChange={(e) => setTitleHi(e.target.value)}
                    placeholder="हिंदी शीर्षक दर्ज करें..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Hindi Excerpt (संक्षिप्त विवरण)
                  </label>
                  <textarea
                    rows={2}
                    value={excerptHi}
                    onChange={(e) => setExcerptHi(e.target.value)}
                    placeholder="संक्षिप्त सारांश..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Hindi Body (मुख्य लेख)
                  </label>
                  <TiptapStudioEditor
                    value={contentHi}
                    onChange={setContentHi}
                    placeholder="हिंदी में विस्तृत कर मार्गदर्शन लिखें..."
                  />
                </div>
              </>
            )}
          </div>

          {/* Takeaways & Summary */}
          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="font-heading text-sm font-bold text-[var(--text-primary)]">
              Key Takeaways &amp; Editorial Summary
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Quick Summary Box (Optional)
              </label>
              <textarea
                rows={2}
                value={aiSummary}
                onChange={(e) => setAiSummary(e.target.value)}
                placeholder="Concise summary displayed in the Quick Summary box above the article..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none focus:border-[var(--brand-royal)]"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-semibold text-[var(--text-secondary)]">
                  Key Takeaways Bullet Points
                </label>
                <button
                  type="button"
                  onClick={() => setKeyTakeaways((prev) => [...prev, ""])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-royal)]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Point
                </button>
              </div>
              <div className="space-y-2">
                {keyTakeaways.map((kt, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={kt}
                      onChange={(e) =>
                        setKeyTakeaways((prev) =>
                          prev.map((v, i) => (i === idx ? e.target.value : v))
                        )
                      }
                      placeholder={`Takeaway #${idx + 1}`}
                      className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setKeyTakeaways((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Official Citations */}
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-sm font-bold text-[var(--text-primary)]">
                Official Government Source Citations
              </h2>
              <button
                type="button"
                onClick={() =>
                  setCitations((prev) => [
                    ...prev,
                    { title: "", url: "", authority: "CBDT / Income Tax India" },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-royal)]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Reference
              </button>
            </div>
            {citations.map((cit, idx) => (
              <div
                key={idx}
                className="grid gap-2 rounded-xl border border-[var(--border)] p-3 sm:grid-cols-12"
              >
                <input
                  value={cit.title}
                  onChange={(e) =>
                    setCitations((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, title: e.target.value } : c
                      )
                    )
                  }
                  placeholder="Circular title"
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs sm:col-span-4"
                />
                <input
                  value={cit.url}
                  onChange={(e) =>
                    setCitations((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, url: e.target.value } : c
                      )
                    )
                  }
                  placeholder="https://incometaxindia.gov.in/..."
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs sm:col-span-5"
                />
                <input
                  value={cit.authority || ""}
                  onChange={(e) =>
                    setCitations((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, authority: e.target.value } : c
                      )
                    )
                  }
                  placeholder="CBDT / CBIC"
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs sm:col-span-2"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCitations((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10 sm:col-span-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar: Taxonomy, Tax Metadata, Publishing & SEO */}
        <div className="space-y-6 lg:col-span-4">
          {/* Publishing & Placement */}
          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="font-heading text-sm font-bold text-[var(--text-primary)]">
              Publishing &amp; Placement
            </h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Blog["status"])}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs font-semibold outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {status === "scheduled" ? (
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]">
                  <CalendarClock className="h-3.5 w-3.5" /> Schedule Publish Date/Time
                </label>
                <input
                  type="datetime-local"
                  value={scheduledFor ? scheduledFor.slice(0, 16) : ""}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
                />
              </div>
            ) : null}

            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-[var(--brand-royal)]"
                />
                Feature on Homepage &amp; Category Hero
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={trending}
                  onChange={(e) => setTrending(e.target.checked)}
                  className="accent-[var(--brand-royal)]"
                />
                Mark as Trending Read
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={syncToWordPress}
                  onChange={(e) => setSyncToWordPress(e.target.checked)}
                  className="accent-[var(--brand-royal)]"
                />
                Sync / Publish to WordPress
              </label>
            </div>
          </div>

          {/* Taxonomy & Author */}
          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="font-heading text-sm font-bold text-[var(--text-primary)]">
              Taxonomy &amp; Attribution
            </h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Author Profile
              </label>
              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
              >
                <option value="">Use my signed-in account</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.designation})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Tags
              </label>

              {/* Selected Tags Chips */}
              {selectedTags.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {selectedTags.map((tagName) => (
                    <span
                      key={tagName}
                      className="inline-flex items-center gap-1 rounded-md bg-[var(--brand-royal)] px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      #{tagName}
                      <button
                        type="button"
                        onClick={() => removeTag(tagName)}
                        aria-label={`Remove tag ${tagName}`}
                        className="ml-0.5 rounded-full p-0.5 hover:bg-white/20"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Interactive Comma-Separated Tag Input */}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.includes(",")) {
                    const segments = val.split(",");
                    const trailing = segments.pop() ?? "";
                    addTagsFromString(segments.join(","));
                    setTagInput(trailing);
                  } else {
                    setTagInput(val);
                  }
                }}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData("text");
                  if (pasted.includes(",")) {
                    e.preventDefault();
                    addTagsFromString(
                      tagInput ? `${tagInput},${pasted}` : pasted
                    );
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTagsFromString(tagInput);
                  }
                }}
                onBlur={() => {
                  if (tagInput.trim()) {
                    addTagsFromString(tagInput);
                  }
                }}
                placeholder="e.g. Old Tax Regime, New Tax Regime, Income Tax"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--brand-royal)]"
              />

              {/* Preset Tags (if configured) */}
              {tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tags.map((t) => {
                    const active = selectedTags.includes(t.name);
                    if (active) return null;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTagName(t.name)}
                        className="rounded-md border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--brand-royal)]"
                      >
                        + #{t.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                  Financial Year
                </label>
                <input
                  value={financialYear}
                  onChange={(e) => setFinancialYear(e.target.value)}
                  placeholder="2025-26"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                  Assessment Year
                </label>
                <input
                  value={assessmentYear}
                  onChange={(e) => setAssessmentYear(e.target.value)}
                  placeholder="2026-27"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                Provision Effective Date
              </label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs"
              />
            </div>
          </div>

          {/* Cover Image */}
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="font-heading text-sm font-bold text-[var(--text-primary)]">
              Featured Cover Image
            </h3>
            {coverImage ? (
              <div className="relative h-36 w-full overflow-hidden rounded-xl">
                <Image
                  src={coverImage}
                  alt={coverImageAlt || title || "Cover preview"}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ) : null}
            <input
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="Paste HTTPS URL or upload below..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--brand-royal)] hover:border-[var(--brand-royal)]">
              <Upload className="h-3.5 w-3.5" />
              {uploadingCover ? "Uploading..." : "Upload to Firebase Storage"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                onChange={handleCoverUpload}
                className="hidden"
              />
            </label>
            <input
              value={coverImageAlt}
              onChange={(e) => setCoverImageAlt(e.target.value)}
              placeholder="Cover Image Alt Text (SEO)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
          </div>

          {/* SEO Inputs + Live Transparent Analyzer */}
          <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="font-heading text-sm font-bold text-[var(--text-primary)]">
              SEO Fields
            </h3>
            <input
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Custom SEO Title (defaults to article title)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
            <textarea
              rows={2}
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder="Custom Meta Description"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
            <input
              value={focusKeyword}
              onChange={(e) => setFocusKeyword(e.target.value)}
              placeholder="Focus Keyword (e.g., new tax regime)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
            <input
              value={canonicalUrl}
              onChange={(e) => setCanonicalUrl(e.target.value)}
              placeholder="Canonical URL (optional)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
            <input
              value={ogImage}
              onChange={(e) => setOgImage(e.target.value)}
              placeholder="Open Graph Image URL (optional)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            />
            <div className="flex items-center justify-between gap-2 text-xs">
              <select
                value={schemaType}
                onChange={(e) =>
                  setSchemaType(
                    e.target.value as "Article" | "NewsArticle" | "HowTo"
                  )
                }
                className="rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs"
              >
                <option value="Article">Schema: Article</option>
                <option value="NewsArticle">Schema: NewsArticle</option>
                <option value="HowTo">Schema: HowTo</option>
              </select>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={noIndex}
                  onChange={(e) => setNoIndex(e.target.checked)}
                />
                noindex
              </label>
            </div>
          </div>

          <SeoAnalyzerPanel
            title={title}
            slug={slug}
            excerpt={excerpt}
            contentHtml={content}
            coverImageAlt={coverImageAlt}
            seoTitle={seoTitle}
            metaDescription={metaDescription}
            focusKeyword={focusKeyword}
            existingLinks={existingLinks}
          />
        </div>
      </div>
    </div>
  );
}
