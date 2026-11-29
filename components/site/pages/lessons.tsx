import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SeriesCard, seriesCover, seriesDuration } from "@/components/site/series-card";
import { formatDate, formatDuration } from "@/lib/format";
import { listLessonCategories, listPublicSeries, listRecentPublicLessons, mediaByIds } from "@/lib/lessons";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function lessonsMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const visible = settings.nav.lessons && settings.lessonsVisible;
  return {
    title: settings.lessonsSeoTitle || settings.lessonsTitle,
    description: settings.lessonsSeoDescription || settings.lessonsIntro.replace(/\s+/g, " ").slice(0, 180),
    alternates: { canonical: "/שיעורי-תורה" },
    robots: visible ? undefined : { index: false, follow: false },
  };
}

export default async function LessonsLibraryPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; page?: string }> }) {
  const settings = await getSettings();
  if (!settings.nav.lessons || !settings.lessonsVisible) notFound();
  const query = await searchParams;
  const q = query.q?.trim() ?? "";
  const category = query.category?.trim() ?? "";
  const page = Number(query.page ?? "1");
  const currentPage = Number.isInteger(page) && page > 0 ? page : 1;
  const [categories, result, recent] = await Promise.all([
    listLessonCategories(),
    listPublicSeries({ q, categorySlug: category, page: currentPage }),
    listRecentPublicLessons(6),
  ]);
  const covers = await mediaByIds(result.series.map((item) => item.coverMediaId));
  const pages = Math.max(1, Math.ceil(result.total / result.pageSize));
  const featured = result.series.filter((item) => item.featured);
  const showFeatured = featured.length > 0 && currentPage === 1 && !q;
  const catalog = showFeatured ? result.series.filter((item) => !item.featured) : result.series;
  const paragraphs = settings.lessonsIntro.split(/\n\n+/).filter(Boolean);
  const filters = new URLSearchParams();
  if (q) filters.set("q", q);
  if (category) filters.set("category", category);

  return (
    <main className="mx-auto max-w-6xl px-5 pb-12 pt-6">
      <p className="text-sm text-gold-deep"><Link href="/">דף הבית</Link> / שיעורי תורה</p>
      <h1 className="mt-4 text-center font-serif text-4xl text-navy sm:text-5xl">{settings.lessonsTitle}</h1>
      {settings.lessonsSubtitle ? <p className="mx-auto mt-4 max-w-2xl text-center text-lg leading-8">{settings.lessonsSubtitle}</p> : null}
      <div className="mx-auto mt-6 max-w-3xl space-y-4 text-center leading-8 text-muted">
        {paragraphs.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
      </div>
      <form className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row" action="/שיעורי-תורה">
        {category ? <input type="hidden" name="category" value={category} /> : null}
        <label className="flex-1">
          <span className="sr-only">חיפוש בשיעורים</span>
          <input name="q" defaultValue={q} placeholder="חיפוש בשיעורים" className="h-12 w-full border-b border-line bg-transparent" />
        </label>
        <button className="h-12 bg-navy px-5 text-ivory">חיפוש</button>
      </form>
      <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
        <Link href={q ? `/שיעורי-תורה?q=${encodeURIComponent(q)}` : "/שיעורי-תורה"} className={!category ? "underline decoration-gold underline-offset-4" : ""}>הכול</Link>
        {categories.map((item) => (
          <Link key={item.id} href={`/שיעורי-תורה?category=${item.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={category === item.slug ? "underline decoration-gold underline-offset-4" : ""}>
            {item.name}
          </Link>
        ))}
      </div>

      {result.total === 0 ? (
        <section className="mx-auto mt-12 max-w-2xl rounded-2xl border border-line bg-paper px-6 py-12 text-center shadow-sm">
          <h2 className="font-serif text-3xl text-navy">השיעורים יופיעו כאן לאחר פרסומם</h2>
          <p className="mt-4 leading-8 text-muted">עדיין אין סדרות שיעורים שפורסמו{q || category ? " לפי החיפוש הזה" : ""}. כשהרב יפרסם שיעור, הוא יוצג כאן לצפייה בזמן שנוח לכם.</p>
        </section>
      ) : (
        <>
          {showFeatured ? (
            <section className="mt-12">
              <h2 className="font-serif text-3xl text-navy">{settings.lessonsFeaturedTitle}</h2>
              <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {featured.map((item) => (
                  <li key={item.id}>
                    <SeriesCard href={`/שיעורי-תורה/${item.slug}`} title={item.title} summary={item.summary} category={item.category?.name ?? ""} count={item.lessons.length} duration={seriesDuration(item.lessons)} image={seriesCover(item.coverMediaId && covers.get(item.coverMediaId) ? `/media/${item.coverMediaId}` : "", item.lessons[0]?.youtubeId)} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {catalog.length > 0 ? <section className="mt-12">
            <h2 className="font-serif text-3xl text-navy">{q || category ? "תוצאות" : "כל הסדרות"}</h2>
            <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {catalog.map((item) => (
                <li key={item.id}>
                  <SeriesCard href={`/שיעורי-תורה/${item.slug}`} title={item.title} summary={item.summary} category={item.category?.name ?? ""} count={item.lessons.length} duration={seriesDuration(item.lessons)} image={seriesCover(item.coverMediaId && covers.get(item.coverMediaId) ? `/media/${item.coverMediaId}` : "", item.lessons[0]?.youtubeId)} />
                </li>
              ))}
            </ul>
          </section> : null}
          {pages > 1 ? (
            <nav className="mt-8 flex items-center justify-between text-sm" aria-label="עמודים">
              {currentPage > 1 ? <Link href={`/שיעורי-תורה?${new URLSearchParams({ ...Object.fromEntries(filters), page: String(currentPage - 1) })}`}>העמוד הקודם</Link> : <span />}
              <span>עמוד {currentPage} מתוך {pages}</span>
              {currentPage < pages ? <Link href={`/שיעורי-תורה?${new URLSearchParams({ ...Object.fromEntries(filters), page: String(currentPage + 1) })}`}>העמוד הבא</Link> : <span />}
            </nav>
          ) : null}
        </>
      )}

      {recent.length > 0 && !q && !category ? (
        <section className="mt-14 border-t border-line pt-10">
          <h2 className="font-serif text-3xl text-navy">{settings.lessonsRecentTitle}</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {recent.map((lesson) => (
              <li key={lesson.id}>
                <Link href={`/שיעורי-תורה/${lesson.series.slug}/${lesson.slug}`} className="flex flex-wrap items-baseline justify-between gap-3 py-4">
                  <span className="font-serif text-xl text-navy">{lesson.title}</span>
                  <span className="text-sm text-muted">{lesson.series.title}{lesson.durationSeconds ? ` · ${formatDuration(lesson.durationSeconds)}` : ""}{lesson.publishedAt ? ` · ${formatDate(lesson.publishedAt)}` : ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
