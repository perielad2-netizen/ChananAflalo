import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lessons/player";
import { CoverImage } from "@/components/site/cover-image";
import { YoutubeImage } from "@/components/site/youtube-image";
import { SeriesCard, seriesCover, seriesDuration } from "@/components/site/series-card";
import { getCurrentAdmin } from "@/lib/auth";
import { formatDate, formatDuration } from "@/lib/format";
import { LESSON_SPEAKER } from "@/lib/lesson-rules";
import { getSeriesBySlug, listRelatedSeries, mediaByIds } from "@/lib/lessons";
import { renderMarkdown } from "@/lib/markdown";
import { isYoutubeId } from "@/lib/youtube";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

async function load(seriesSlug: string, lessonSlug: string | undefined, previewRequested: boolean) {
  const [settings, admin, series] = await Promise.all([getSettings(), getCurrentAdmin(), getSeriesBySlug(seriesSlug)]);
  if (!settings.nav.lessons || !settings.lessonsVisible || !series) return null;
  const preview = previewRequested && Boolean(admin);
  if (series.status !== "PUBLISHED" && !preview) return null;
  const lessons = series.lessons.filter((lesson) => preview || lesson.status === "PUBLISHED");
  if (lessonSlug && !lessons.some((lesson) => lesson.slug === lessonSlug)) return null;
  const selected = lessonSlug ? lessons.find((lesson) => lesson.slug === lessonSlug) ?? null : lessons[0] ?? null;
  return { settings, series, lessons, selected, preview };
}

export async function lessonSeriesMetadata(seriesSlug: string, lessonSlug: string | undefined, previewRequested: boolean): Promise<Metadata> {
  const data = await load(seriesSlug, lessonSlug, previewRequested);
  if (!data) return { title: "השיעור אינו זמין", robots: { index: false, follow: false } };
  const { series, selected, preview } = data;
  const title = selected ? `${selected.title} – ${series.title}` : series.title;
  const description = selected ? selected.summary || series.summary || selected.title : series.summary || series.title;
  const path = selected && lessonSlug ? `/שיעורי-תורה/${series.slug}/${selected.slug}` : `/שיעורי-תורה/${series.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: preview || series.status !== "PUBLISHED" || (selected && selected.status !== "PUBLISHED") ? { index: false, follow: false } : undefined,
  };
}

export default async function LessonSeriesPage({
  seriesSlug,
  lessonSlug,
  previewRequested,
}: {
  seriesSlug: string;
  lessonSlug?: string;
  previewRequested: boolean;
}) {
  const data = await load(seriesSlug, lessonSlug, previewRequested);
  if (!data) notFound();
  const { series, lessons, selected, preview } = data;
  const related = series.status === "PUBLISHED" ? await listRelatedSeries(series.id, series.categoryId) : [];
  const media = await mediaByIds([series.coverMediaId, ...related.map((item) => item.coverMediaId)]);
  const index = selected ? lessons.findIndex((lesson) => lesson.id === selected.id) : -1;
  const previous = index > 0 ? lessons[index - 1] : null;
  const next = index >= 0 ? lessons[index + 1] : null;
  const body = series.body.trim() ? renderMarkdown(series.body) : "";
  const notes = selected?.notes.trim() ? renderMarkdown(selected.notes) : "";
  const uploadedCover = series.coverMediaId && media.get(series.coverMediaId) ? `/media/${series.coverMediaId}` : "";
  const coverVideoId = lessons.find((lesson) => lesson.status === "PUBLISHED")?.youtubeId ?? lessons[0]?.youtubeId ?? "";

  return (
    <main id="series-top" className="mx-auto max-w-6xl scroll-mt-32 px-5 pb-12 pt-5">
      {preview ? <p className="mb-6 border border-gold/40 bg-gold/15 px-4 py-3 text-center text-sm">תצוגה מקדימה למנהל. תוכן בטיוטה אינו גלוי לציבור.</p> : null}
      <nav className="text-sm text-muted" aria-label="מיקום">
        <Link href="/">דף הבית</Link>
        <span> / </span>
        <Link href="/שיעורי-תורה">שיעורי תורה</Link>
        <span> / </span>
        <Link href={`/שיעורי-תורה/${series.slug}`}>{series.title}</Link>
        {selected && lessonSlug ? <span> / {selected.title}</span> : null}
      </nav>
      <header className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          {series.category ? <p className="text-sm text-gold-deep">{series.category.name}</p> : null}
          <h1 className="mt-2 font-serif text-3xl text-navy sm:text-4xl">{series.title}</h1>
          {series.summary ? <p className="mt-4 text-lg leading-8">{series.summary}</p> : null}
          <p className="mt-4 text-sm text-muted">
            {lessons.length === 1 ? "שיעור אחד זמין" : `${lessons.length} שיעורים זמינים`}
            {` · ${LESSON_SPEAKER}`}
          </p>
          {body ? <div className="prose-site mt-6 leading-8" dangerouslySetInnerHTML={{ __html: body }} /> : null}
        </div>
        {uploadedCover || isYoutubeId(coverVideoId) ? (
          <div className="hidden aspect-video w-full overflow-hidden rounded-2xl bg-navy shadow-sm lg:block">
            {uploadedCover ? <CoverImage src={uploadedCover} /> : <YoutubeImage id={coverVideoId} quality="high" />}
          </div>
        ) : null}
      </header>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          {selected ? (
            <>
              <LessonPlayer key={selected.id} videoId={selected.youtubeId} title={selected.title} />
              <h2 className="mt-6 font-serif text-3xl text-navy">{selected.title}</h2>
              <p className="mt-3 text-sm text-muted">
                {selected.status === "DRAFT" ? "טיוטה · " : ""}
                {selected.recordedOn ? formatDate(selected.recordedOn) : ""}
                {selected.durationSeconds ? `${selected.recordedOn ? " · " : ""}${formatDuration(selected.durationSeconds)}` : ""}
              </p>
              {selected.summary ? <p className="mt-4 leading-8">{selected.summary}</p> : null}
              {notes ? (
                <section className="mt-6 border-t border-line pt-6">
                  <h3 className="font-serif text-2xl text-navy">הערות ומקורות</h3>
                  <div className="prose-site mt-3 leading-8" dangerouslySetInnerHTML={{ __html: notes }} />
                </section>
              ) : null}
              <nav className="mt-8 flex flex-wrap justify-between gap-4 text-sm" aria-label="שיעורים סמוכים">
                {previous ? <Link className="underline decoration-gold underline-offset-4" href={`/שיעורי-תורה/${series.slug}/${previous.slug}${preview ? "?preview=1" : ""}`}>השיעור הקודם: {previous.title}</Link> : <span />}
                {next ? <Link className="underline decoration-gold underline-offset-4" href={`/שיעורי-תורה/${series.slug}/${next.slug}${preview ? "?preview=1" : ""}`}>השיעור הבא: {next.title}</Link> : <span />}
              </nav>
            </>
          ) : (
            <p className="border border-line bg-paper px-6 py-8 leading-8">השיעורים בסדרה זו עדיין לא פורסמו.</p>
          )}
        </div>
        <ol className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm" aria-label="רשימת השיעורים">
          {lessons.length === 0 ? <li className="px-4 py-5 text-sm text-muted">אין שיעורים זמינים.</li> : null}
          {lessons.map((lesson, lessonIndex) => {
            const active = selected?.id === lesson.id;
            const href = `/שיעורי-תורה/${series.slug}/${lesson.slug}${preview ? "?preview=1" : ""}`;
            return (
              <li key={lesson.id} className={active ? "border-s-4 border-gold bg-paper" : "border-s-4 border-transparent"}>
                <Link href={href} aria-current={active ? "true" : undefined} className="flex items-center gap-3 px-3 py-3">
                  <span className="relative w-24 shrink-0 overflow-hidden rounded-lg bg-navy sm:w-28">
                    <span className="block aspect-video">
                      <YoutubeImage id={lesson.youtubeId} compact quality="compact" />
                    </span>
                    <span className={`absolute inset-0 flex items-center justify-center ${active ? "bg-navy/20" : "bg-navy/25"}`} aria-hidden="true">
                      <span className={`flex size-6 items-center justify-center rounded-full ${active ? "bg-gold text-navy" : "bg-ivory/90 text-navy"}`}>
                        <svg viewBox="0 0 16 16" className="ms-0.5 size-3"><path d="M5 3.2 L12.6 8 L5 12.8 Z" fill="currentColor" /></svg>
                      </span>
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-xs text-muted">{lessonIndex + 1}{lesson.status === "DRAFT" ? " · טיוטה" : ""}</span>
                    <span className="mt-0.5 block truncate font-serif text-base text-navy">{lesson.title}</span>
                  </span>
                  {lesson.durationSeconds ? <span className="shrink-0 text-xs text-muted">{formatDuration(lesson.durationSeconds)}</span> : null}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>

      {related.length > 0 ? (
        <section className="mt-14 border-t border-line pt-10">
          <h2 className="font-serif text-3xl text-navy">סדרות נוספות</h2>
          <ul className="mt-6 grid gap-5 md:grid-cols-3">
            {related.map((item) => (
              <li key={item.id}>
                <SeriesCard href={`/שיעורי-תורה/${item.slug}`} title={item.title} summary={item.summary} category={item.category?.name ?? ""} count={item.lessons.length} duration={seriesDuration(item.lessons)} image={seriesCover(item.coverMediaId && media.get(item.coverMediaId) ? `/media/${item.coverMediaId}` : "", item.lessons[0]?.youtubeId)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
