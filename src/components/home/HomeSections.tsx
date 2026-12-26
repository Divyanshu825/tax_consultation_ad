import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Calendar,
  FileDown,
  HelpCircle,
  Search,
  UserCheck,
} from "lucide-react";
import { ArticleCard } from "@/components/blog/ArticleCard";
import {
  AnimatedCounter,
  ClipReveal,
  FadeInSection,
  HeroGsapStage,
} from "@/components/common/MotionPrimitives";
import { NewsletterForm } from "@/components/common/NewsletterForm";
import { AiPromoBanner } from "@/components/home/AiPromoBanner";
import { InteractiveDeadlinesStrip } from "@/components/home/InteractiveDeadlinesStrip";
import { CALCULATOR_CARDS } from "@/config/site";
import { DEFAULT_TAX_RULES } from "@/features/calculators/default-rules";
import { formatDate, formatINR } from "@/lib/utils/format";
import type {
  AppSettings,
  AuthorProfile,
  Blog,
  Category,
  PlatformNotification,
  TaxCalendarEvent,
} from "@/types/database";

function EditorialSectionHeader({
  code,
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionHref,
}: {
  code: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="mb-8 border-b border-border pb-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            <span className="font-bold text-primary">{code}</span>
            <span className="h-px w-6 bg-border-strong" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {subtitle}
            </p>
          ) : null}
        </div>
        {actionLabel && actionHref ? (
          <Link
            href={actionHref}
            className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:text-primary"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function HomeSections({
  settings,
  blogs,
  categories,
  notifications,
  calendarEvents,
  experts,
}: {
  settings: AppSettings;
  blogs: Blog[];
  categories: Category[];
  notifications: PlatformNotification[];
  calendarEvents: TaxCalendarEvent[];
  experts: AuthorProfile[];
}) {
  const orderedSections = [...(settings.homepageSections || [])]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const featuredBlogs = blogs.filter((b) => b.featured);
  const trendingBlogs = blogs.filter((b) => b.trending);
  const incomeTaxBlogs = blogs.filter((b) => b.categorySlug === "income-tax");
  const gstBlogs = blogs.filter((b) => b.categorySlug === "gst");
  const financeBlogs = blogs.filter(
    (b) => b.categorySlug !== "income-tax" && b.categorySlug !== "gst"
  );
  const mostReadBlogs = [...blogs].sort((a, b) => (b.views || 0) - (a.views || 0));

  const tickerItems = [
    ...notifications.slice(0, 4).map((n) => ({
      id: n.id,
      badge: n.category.toUpperCase(),
      text: n.title,
      href: "/notifications",
    })),
    ...blogs.slice(0, 4).map((b) => ({
      id: b.id,
      badge: b.categoryName.toUpperCase(),
      text: b.title,
      href: `/blog/${b.slug}`,
    })),
  ];

  const activeRule = DEFAULT_TAX_RULES[0];

  return (
    <div>
      {orderedSections.map((sec) => {
        // 1. LIVE TAX WIRE TICKER
        if (sec.key === "ticker") {
          if (!settings.announcementEnabled || tickerItems.length === 0) {
            return null;
          }
          const doubled = [...tickerItems, ...tickerItems];
          return (
            <div
              key={sec.id}
              className="border-b border-border-strong bg-navy text-[#F7F6F2]"
            >
              <div className="mx-auto flex max-w-7xl items-center overflow-hidden px-4 sm:px-6 lg:px-8">
                <span className="z-10 flex shrink-0 items-center gap-2 border-r border-white/15 bg-navy py-2 pr-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-emerald">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
                  WIRE
                </span>
                <div className="flex-1 overflow-hidden py-2 pl-4">
                  <div className="tpc-ticker-track items-center gap-10">
                    {doubled.map((item, i) => (
                      <Link
                        key={`${item.id}-${i}`}
                        href={item.href}
                        className="inline-flex shrink-0 items-center gap-2.5 text-xs text-slate-300 transition-colors hover:text-white"
                      >
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-emerald">
                          [{item.badge}]
                        </span>
                        <span>{item.text}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        }

        // 2. EDITORIAL BROADSHEET HERO COMPOSITION
        if (sec.key === "hero") {
          const leadBlog = featuredBlogs[0] || blogs[0];
          const wireNotes = notifications.slice(0, 3);
          const nextDeadline = calendarEvents[0];
          const words = sec.title.split(/\s+/);

          return (
            <section
              key={sec.id}
              className="border-b border-border bg-background"
            >
              <HeroGsapStage className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20">
                {/* Masthead Meta Row */}
                <div
                  data-gsap-stagger
                  className="flex flex-wrap items-center justify-between gap-3 pb-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
                >
                  <span>
                    VOL. I · DIRECT &amp; INDIRECT TAX INTELLIGENCE
                  </span>
                  <span className="text-foreground">
                    ACTIVE ASSESSMENT: FY {activeRule.financialYear} (AY{" "}
                    {activeRule.assessmentYear})
                  </span>
                </div>

                <div
                  data-gsap-rule
                  className="h-px w-full bg-foreground/80"
                />

                {/* Oversized Display Masthead Headline + Minimal Search */}
                <div className="grid gap-8 py-8 lg:grid-cols-12 lg:items-end lg:py-10">
                  <div className="lg:col-span-8">
                    <h1 className="font-editorial text-[2.45rem] font-medium leading-[1.03] tracking-[-0.025em] text-foreground sm:text-5xl lg:text-[4.15rem]">
                      {words.map((w, idx) => (
                        <span
                          key={`${w}-${idx}`}
                          className="mr-[0.22em] inline-block overflow-hidden align-bottom"
                        >
                          <span data-gsap-word className="inline-block">
                            {w}
                          </span>
                        </span>
                      ))}
                    </h1>
                  </div>

                  <div data-gsap-stagger className="space-y-4 lg:col-span-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {sec.subtitle}
                    </p>
                    <form
                      action="/search"
                      method="GET"
                      className="flex items-center border-b border-foreground pb-2"
                    >
                      <Search className="mr-2.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <input
                        type="search"
                        name="q"
                        placeholder="Search Sec 80C, GSTR-2B, 115BAC..."
                        className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="ml-2 shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-primary hover:underline"
                      >
                        Find &rarr;
                      </button>
                    </form>
                  </div>
                </div>

                <div
                  data-gsap-rule
                  className="mb-8 h-px w-full bg-border-strong"
                />

                {/* Asymmetric Broadsheet Grid: Lead Feature (7 cols) + Intelligence Wire (5 cols) */}
                <div className="grid gap-10 lg:grid-cols-12">
                  {/* Left: Lead Editorial Visual */}
                  <div data-gsap-parallax className="lg:col-span-7">
                    {leadBlog ? (
                      <article className="group">
                        <Link
                          href={`/blog/${leadBlog.slug}`}
                          data-gsap-clip
                          className="relative block aspect-[16/10] w-full overflow-hidden rounded-sm border border-border-strong bg-background-elevated"
                        >
                          {leadBlog.coverImage ? (
                            <Image
                              src={leadBlog.coverImage}
                              alt={leadBlog.coverImageAlt || leadBlog.title}
                              fill
                              priority
                              sizes="(max-width: 1024px) 100vw, 60vw"
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="bg-editorial-ledger flex h-full flex-col justify-between bg-navy p-8 text-[#F7F6F2]">
                              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald">
                                LEAD BRIEF · {leadBlog.categoryName}
                              </span>
                              <p className="font-editorial text-3xl font-medium leading-tight">
                                {leadBlog.title}
                              </p>
                            </div>
                          )}
                        </Link>

                        <div data-gsap-float className="mt-5">
                          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                            <span className="font-bold text-primary">
                              {leadBlog.categoryName}
                            </span>
                            {leadBlog.financialYear ? (
                              <span>· FY {leadBlog.financialYear}</span>
                            ) : null}
                            <span>
                              · {formatDate(leadBlog.publishedAt || leadBlog.createdAt)}
                            </span>
                          </div>
                          <Link href={`/blog/${leadBlog.slug}`}>
                            <h2 className="mt-2 font-editorial text-2xl font-medium leading-[1.18] text-foreground transition-colors group-hover:text-primary sm:text-3xl">
                              {leadBlog.title}
                            </h2>
                          </Link>
                          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground line-clamp-2">
                            {leadBlog.excerpt}
                          </p>
                        </div>
                      </article>
                    ) : (
                      /* High-craft Live Statutory Regime Ledger when CMS has no published posts yet */
                      <div
                        data-gsap-clip
                        className="rounded-sm border border-border-strong bg-surface p-6 sm:p-8"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                            STATUTORY TAX LEDGER · FY {activeRule.financialYear}
                          </span>
                          <span className="font-mono text-[10px] text-emerald">
                            NEW REGIME U/S 115BAC
                          </span>
                        </div>

                        <h2 className="mt-4 font-editorial text-2xl font-medium text-foreground sm:text-3xl">
                          Verified Income Tax Slabs &amp; Rebate Ceilings
                        </h2>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          {activeRule.notes}
                        </p>

                        <div className="mt-5 overflow-x-auto border-t border-b border-border">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-border font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                <th className="py-2.5 pr-4">Income Bracket</th>
                                <th className="py-2.5 pr-4">Tax Rate</th>
                                <th className="py-2.5 text-right">Notes</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border tabular-nums">
                              {activeRule.newRegime.slabs.slice(0, 5).map((s, idx) => {
                                const prev =
                                  idx === 0
                                    ? 0
                                    : activeRule.newRegime.slabs[idx - 1].upto ?? 0;
                                return (
                                  <tr key={idx}>
                                    <td className="py-2.5 pr-4 font-medium text-foreground">
                                      {s.upto
                                        ? `${formatINR(prev)} – ${formatINR(s.upto)}`
                                        : `Above ${formatINR(prev)}`}
                                    </td>
                                    <td className="py-2.5 pr-4 font-mono font-bold text-primary">
                                      {s.rate}%
                                    </td>
                                    <td className="py-2.5 text-right text-muted-foreground">
                                      {s.rate === 0
                                        ? "Nil tax"
                                        : idx <= 2
                                        ? "87A eligible"
                                        : "+ 4% Cess"}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                          <Link
                            href="/calculators/income-tax"
                            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-primary hover:underline"
                          >
                            Compare Old vs New Tax Regime{" "}
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            href="/admin/blogs/new"
                            className="font-mono text-[11px] text-muted-foreground hover:text-foreground"
                          >
                            Publish Lead Story &rarr;
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right: Ruled Tax Intelligence Wire Column */}
                  <div
                    data-gsap-stagger
                    className="flex flex-col justify-between border-t border-border pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-border pb-3">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-foreground">
                          TAX INTELLIGENCE WIRE
                        </span>
                        <Link
                          href="/notifications"
                          className="font-mono text-[10px] uppercase tracking-wider text-primary hover:underline"
                        >
                          All Circulars
                        </Link>
                      </div>

                      {wireNotes.length > 0 ? (
                        <div className="divide-y divide-border">
                          {wireNotes.map((note) => (
                            <Link
                              key={note.id}
                              href="/notifications"
                              className="group block py-4 transition-colors"
                            >
                              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                                <span className="font-semibold text-primary">
                                  {note.category}
                                </span>
                                <span className="text-muted-foreground">
                                  {formatDate(note.publishedAt || note.createdAt)}
                                </span>
                              </div>
                              <p className="mt-1.5 font-heading text-sm font-bold leading-snug text-foreground group-hover:text-primary line-clamp-2">
                                {note.title}
                              </p>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="divide-y divide-border">
                          {CALCULATOR_CARDS.slice(0, 3).map((tool, i) => (
                            <Link
                              key={tool.slug}
                              href={tool.href}
                              className="group flex items-start justify-between gap-3 py-4"
                            >
                              <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                                  UTILITY 0{i + 1} · {tool.badge}
                                </span>
                                <p className="mt-1 font-heading text-sm font-bold text-foreground group-hover:text-primary">
                                  {tool.title}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                                  {tool.description}
                                </p>
                              </div>
                              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Next Compliance Milestone Spotlight */}
                    <div className="mt-6 border-t-2 border-foreground pt-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">
                          NEXT STATUTORY DEADLINE
                        </span>
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      {nextDeadline ? (
                        <Link
                          href="/tax-calendar"
                          className="group mt-2 block"
                        >
                          <p className="font-mono text-xs font-bold text-primary">
                            {formatDate(nextDeadline.dueDate)} ·{" "}
                            {nextDeadline.category.toUpperCase()}
                          </p>
                          <p className="mt-1 font-heading text-sm font-bold text-foreground group-hover:underline">
                            {nextDeadline.title}
                          </p>
                        </Link>
                      ) : (
                        <Link
                          href="/tax-calendar"
                          className="mt-2 inline-flex items-center gap-1 font-heading text-sm font-bold text-foreground hover:text-primary"
                        >
                          Open Full Tax Calendar &rarr;
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </HeroGsapStage>
            </section>
          );
        }

        // 3. ARCHITECTURAL STATS LEDGER
        if (sec.key === "stats") {
          return (
            <section
              key={sec.id}
              className="border-b border-border bg-surface"
            >
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 divide-y divide-border lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                  {[
                    { label: "Published Briefings", value: blogs.length, accent: "text-foreground" },
                    { label: "Tax Calculators", value: CALCULATOR_CARDS.length, accent: "text-primary" },
                    { label: "Active Tax Desks", value: categories.length, accent: "text-emerald" },
                    { label: "Compliance Deadlines", value: calendarEvents.length, accent: "text-foreground" },
                  ].map((stat, idx) => (
                    <div
                      key={stat.label}
                      className={`py-7 ${idx > 0 ? "lg:pl-8" : ""} ${idx % 2 === 1 ? "pl-6 lg:pl-8" : "pr-6"}`}
                    >
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        {stat.label}
                      </p>
                      <p className={`mt-2 font-editorial text-4xl font-medium ${stat.accent}`}>
                        <AnimatedCounter value={stat.value} />
                      </p>
                    </div>
                  ))}
                </div>
              </FadeInSection>
            </section>
          );
        }

        // 4. FEATURED & TRENDING EDITORIAL SPREAD
        if (sec.key === "featured") {
          const pool = featuredBlogs.length > 0 ? featuredBlogs : blogs;
          const lead = pool[0];
          const side = (trendingBlogs.length > 0 ? trendingBlogs : pool.slice(1))
            .filter((b) => b.id !== lead?.id)
            .slice(0, 4);
          if (!lead) return null;

          return (
            <section key={sec.id} className="border-b border-border py-16">
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="01"
                  eyebrow="Editorial Spotlight"
                  title={sec.title}
                  subtitle={sec.subtitle}
                  actionLabel="All Articles"
                  actionHref="/blog"
                />
                <ClipReveal>
                  <ArticleCard blog={lead} variant="featured" />
                </ClipReveal>
                {side.length > 0 ? (
                  <div className="mt-10 grid gap-8 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-4">
                    {side.map((b) => (
                      <ArticleCard key={b.id} blog={b} variant="compact" />
                    ))}
                  </div>
                ) : null}
              </FadeInSection>
            </section>
          );
        }

        // 5. INCOME TAX DESK (Full Lead + 3-Col Ruled Strip)
        if (sec.key === "income_tax") {
          const list = incomeTaxBlogs.slice(0, sec.itemLimit || 4);
          if (list.length === 0) return null;
          return (
            <section
              key={sec.id}
              className="border-b border-border bg-surface py-16"
            >
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="02"
                  eyebrow="Direct Taxation"
                  title={sec.title}
                  subtitle={sec.subtitle}
                  actionLabel="Income Tax Desk"
                  actionHref="/category/income-tax"
                />
                <ArticleCard blog={list[0]} variant="featured" />
                {list.length > 1 ? (
                  <div className="mt-10 grid gap-8 border-t border-border pt-8 md:grid-cols-3">
                    {list.slice(1).map((b) => (
                      <ArticleCard key={b.id} blog={b} variant="standard" />
                    ))}
                  </div>
                ) : null}
              </FadeInSection>
            </section>
          );
        }

        // 6. GST DESK (Asymmetric Manifesto Sidebar + Horizontal Ledger)
        if (sec.key === "gst") {
          const list = gstBlogs.slice(0, sec.itemLimit || 4);
          if (list.length === 0) return null;
          return (
            <section key={sec.id} className="border-b border-border py-16">
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="03"
                  eyebrow="Indirect Taxation & CBIC"
                  title={sec.title}
                  subtitle={sec.subtitle}
                  actionLabel="GST Desk"
                  actionHref="/category/gst"
                />
                <div className="grid gap-10 lg:grid-cols-12">
                  <div className="flex flex-col justify-between border-t-2 border-foreground pt-5 lg:col-span-4">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                        INDIRECT TAX BRIEFINGS
                      </p>
                      <h3 className="mt-2 font-editorial text-2xl font-medium text-foreground">
                        GSTR-1, 2B ITC Matching &amp; E-Invoicing
                      </h3>
                      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                        Stay compliant with CBIC circulars, HSN mandates, input
                        tax credit reconciliations, and reverse charge rules.
                      </p>
                    </div>
                    <Link
                      href="/calculators/gst"
                      className="mt-6 inline-flex items-center justify-between border-t border-border pt-4 font-mono text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
                    >
                      <span>Open GST Invoice Engine</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="lg:col-span-8">
                    {list.map((b) => (
                      <ArticleCard key={b.id} blog={b} variant="horizontal" />
                    ))}
                  </div>
                </div>
              </FadeInSection>
            </section>
          );
        }

        // 7. GENERAL FINANCE & COMPLIANCE
        if (sec.key === "finance") {
          const list = financeBlogs.slice(0, sec.itemLimit || 3);
          if (list.length === 0) return null;
          return (
            <section
              key={sec.id}
              className="border-b border-border bg-surface py-16"
            >
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="04"
                  eyebrow="Finance & Strategy"
                  title={sec.title}
                  subtitle={sec.subtitle}
                  actionLabel="Explore Archive"
                  actionHref="/blog"
                />
                <div className="grid gap-8 md:grid-cols-3">
                  {list.map((b) => (
                    <ArticleCard key={b.id} blog={b} variant="standard" />
                  ))}
                </div>
              </FadeInSection>
            </section>
          );
        }

        // 8. TAX INTELLIGENCE / GOVERNMENT NOTIFICATIONS
        if (sec.key === "notifications") {
          if (notifications.length === 0) return null;
          return (
            <section key={sec.id} className="border-b border-border py-16">
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="05"
                  eyebrow="Regulatory Wire"
                  title={sec.title}
                  subtitle={sec.subtitle}
                  actionLabel="All Notifications"
                  actionHref="/notifications"
                />
                <div className="divide-y divide-border border-t border-b border-border bg-surface">
                  {notifications.slice(0, sec.itemLimit || 5).map((note) => (
                    <div
                      key={note.id}
                      className="grid gap-4 px-5 py-5 sm:grid-cols-12 sm:items-center"
                    >
                      <div className="flex items-center gap-3 sm:col-span-3">
                        <span
                          className={`rounded-xs px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                            note.priority === "urgent"
                              ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                              : note.priority === "important"
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                              : "bg-blue-soft text-primary"
                          }`}
                        >
                          {note.category}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {formatDate(note.publishedAt || note.createdAt)}
                        </span>
                      </div>
                      <div className="sm:col-span-6">
                        <h3 className="font-heading text-sm font-bold text-foreground sm:text-base">
                          {note.title}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                          {note.summary}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:col-span-3 sm:justify-end">
                        {note.referenceNumber ? (
                          <span className="font-mono text-[10px] text-muted-foreground">
                            {note.referenceNumber}
                          </span>
                        ) : null}
                        {note.officialPortalUrl ? (
                          <a
                            href={note.officialPortalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-primary hover:underline"
                          >
                            Source <ArrowUpRight className="h-3 w-3" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </FadeInSection>
            </section>
          );
        }

        // 9. TAX TOOLS — STRIPE/LINEAR UTILITY DIRECTORY
        if (sec.key === "calculators") {
          return (
            <section
              key={sec.id}
              className="border-b border-border bg-surface py-16"
            >
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="06"
                  eyebrow="Computational Utilities"
                  title={sec.title}
                  subtitle={sec.subtitle}
                  actionLabel="All Calculators"
                  actionHref="/calculators"
                />
                <div className="divide-y divide-border border-t border-b border-border">
                  {CALCULATOR_CARDS.slice(0, sec.itemLimit || 7).map(
                    (calc, idx) => (
                      <Link
                        key={calc.slug}
                        href={calc.href}
                        className="group grid gap-3 py-5 transition-colors hover:bg-background/70 sm:grid-cols-12 sm:items-center sm:px-4"
                      >
                        <div className="flex items-center gap-4 sm:col-span-4">
                          <span className="font-mono text-xs text-muted-foreground group-hover:text-primary">
                            0{idx + 1}
                          </span>
                          <div>
                            <h3 className="font-heading text-base font-bold text-foreground group-hover:text-primary">
                              {calc.title}
                            </h3>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-emerald">
                              {calc.badge}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-6">
                          {calc.description}
                        </p>

                        <div className="flex items-center justify-end gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground group-hover:text-primary sm:col-span-2">
                          <span>Compute</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </div>
                      </Link>
                    )
                  )}
                </div>
              </FadeInSection>
            </section>
          );
        }

        // 10. COMPLIANCE CALENDAR TIMELINE
        if (sec.key === "deadlines") {
          return (
            <section key={sec.id} className="border-b border-border py-16">
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="07"
                  eyebrow="Compliance Timeline"
                  title={sec.title}
                  subtitle={sec.subtitle}
                />
                <InteractiveDeadlinesStrip events={calendarEvents} />
              </FadeInSection>
            </section>
          );
        }

        // 11. AI TAX INTELLIGENCE PROMO
        if (sec.key === "ai_assistant") {
          return (
            <section
              key={sec.id}
              className="border-b border-border bg-surface py-16"
            >
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <AiPromoBanner title={sec.title} subtitle={sec.subtitle} />
              </FadeInSection>
            </section>
          );
        }

        // 12. KNOWLEDGE CENTER DIRECTORY
        if (sec.key === "knowledge_center") {
          const modules = [
            {
              num: "01",
              title: "Download Center",
              desc: "Verified ITR checklists, Excel workbooks, and statutory forms.",
              href: "/resources",
              icon: FileDown,
            },
            {
              num: "02",
              title: "Tax Glossary",
              desc: "Plain-English & Hindi definitions of Income Tax & GST terminology.",
              href: "/tax-glossary",
              icon: BookOpen,
            },
            {
              num: "03",
              title: "FAQs & Tutorials",
              desc: "Structured beginner-friendly walkthroughs for common filings.",
              href: "/faqs",
              icon: HelpCircle,
            },
            {
              num: "04",
              title: "Tax Calculators",
              desc: "Compare regimes, estimate HRA, TDS, capital gains & advance tax.",
              href: "/calculators",
              icon: Calculator,
            },
          ];

          return (
            <section key={sec.id} className="border-b border-border py-16">
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="08"
                  eyebrow="Reference Archive"
                  title={sec.title}
                  subtitle={sec.subtitle}
                />
                <div className="grid divide-y divide-border border-t border-b border-border bg-surface md:grid-cols-4 md:divide-x md:divide-y-0">
                  {modules.map((m) => {
                    const Icon = m.icon;
                    return (
                      <Link
                        key={m.href}
                        href={m.href}
                        className="group flex flex-col justify-between p-6 transition-colors hover:bg-background"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs text-primary">
                              {m.num}
                            </span>
                            <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                          </div>
                          <h3 className="mt-5 font-editorial text-xl font-medium text-foreground group-hover:text-primary">
                            {m.title}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            {m.desc}
                          </p>
                        </div>
                        <span className="mt-6 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-foreground group-hover:text-primary">
                          Explore <ArrowUpRight className="h-3 w-3" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </FadeInSection>
            </section>
          );
        }

        // 13. MOST-READ NUMBERED INDEX
        if (sec.key === "most_read") {
          const list = mostReadBlogs.slice(0, sec.itemLimit || 6);
          if (list.length === 0) return null;
          return (
            <section
              key={sec.id}
              className="border-b border-border bg-surface py-16"
            >
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <EditorialSectionHeader
                  code="09"
                  eyebrow="Reader Index"
                  title={sec.title}
                  subtitle={sec.subtitle}
                  actionLabel="Browse Popular"
                  actionHref="/blog?sort=popular"
                />
                <div className="grid gap-x-12 md:grid-cols-2">
                  {list.map((b, i) => (
                    <ArticleCard
                      key={b.id}
                      blog={b}
                      variant="numbered"
                      rank={i + 1}
                    />
                  ))}
                </div>
              </FadeInSection>
            </section>
          );
        }

        // 14. ADVISORY CONSULTATION DESK
        if (sec.key === "consultation") {
          return (
            <section key={sec.id} className="border-b border-border py-16">
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid gap-10 border-t-2 border-foreground pt-8 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-6">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-emerald">
                      <UserCheck className="h-3.5 w-3.5" />
                      ADVISORY DESK
                    </span>
                    <h2 className="mt-3 font-editorial text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
                      {sec.title}
                    </h2>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                      {sec.subtitle}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        href="/book-consultation"
                        className="inline-flex h-11 items-center gap-2 rounded-md bg-navy px-5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-primary dark:bg-primary"
                      >
                        Request Inquiry
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href="/experts"
                        className="inline-flex h-11 items-center gap-2 rounded-md border border-border-strong px-5 text-xs font-semibold uppercase tracking-wider text-foreground hover:border-primary"
                      >
                        View Directory
                      </Link>
                    </div>
                  </div>

                  <div className="divide-y divide-border border-t border-b border-border bg-surface lg:col-span-6">
                    {experts.length > 0 ? (
                      experts.slice(0, 3).map((exp) => (
                        <div key={exp.id} className="p-5">
                          <div className="flex items-center justify-between">
                            <p className="font-heading text-base font-bold text-foreground">
                              {exp.name}
                            </p>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                              {exp.qualifications}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-medium text-emerald">
                            {exp.designation}
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                            {exp.bio}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-xs leading-relaxed text-muted-foreground">
                        Chartered Accountants &amp; GST practitioners published
                        via Admin &gt; Authors &amp; Experts appear here for
                        direct inquiry routing.
                      </div>
                    )}
                  </div>
                </div>
              </FadeInSection>
            </section>
          );
        }

        // 15. EDITORIAL NEWSLETTER DISPATCH
        if (sec.key === "newsletter") {
          return (
            <section key={sec.id} className="bg-surface py-16">
              <FadeInSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid gap-8 border-t border-b border-border py-10 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-6">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                      WEEKLY BRIEFING
                    </span>
                    <h2 className="mt-2 font-editorial text-3xl font-medium text-foreground">
                      {sec.title}
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {sec.subtitle}
                    </p>
                  </div>
                  <div className="lg:col-span-6">
                    <NewsletterForm source="homepage" />
                  </div>
                </div>
              </FadeInSection>
            </section>
          );
        }

        return null;
      })}
    </div>
  );
}
