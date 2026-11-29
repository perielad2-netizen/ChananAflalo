import { notFound } from "next/navigation";
import { LessonsNav } from "@/components/admin/lessons-nav";
import { LessonManager, type EditableLesson } from "@/components/admin/lesson-manager";
import { SeriesForm, type SeriesDraft } from "@/components/admin/series-form";
import { formatDuration } from "@/lib/format";
import { getSeriesForEdit, listLessonCategories, mediaByIds } from "@/lib/lessons";

export default async function EditLessonSeriesPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; copied?: string }> }) {
  const { id } = await params;
  const query = await searchParams;
  const [series, categories] = await Promise.all([getSeriesForEdit(id), listLessonCategories()]);
  if (!series) notFound();
  const media = await mediaByIds([series.coverMediaId, ...series.lessons.map((lesson) => lesson.thumbnailMediaId)]);
  const draft: SeriesDraft = {
    id: series.id,
    title: series.title,
    summary: series.summary,
    body: series.body,
    categoryId: series.categoryId ?? "",
    speaker: series.speaker,
    sortOrder: series.sortOrder,
    featured: series.featured,
    seoTitle: series.seoTitle,
    seoDescription: series.seoDescription,
    slug: series.slug,
    coverUrl: series.coverMediaId && media.get(series.coverMediaId) ? `/media/${series.coverMediaId}` : "",
    status: series.status,
  };
  const lessons: EditableLesson[] = series.lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    summary: lesson.summary,
    notes: lesson.notes,
    youtubeUrl: lesson.youtubeUrl,
    youtubeId: lesson.youtubeId,
    duration: formatDuration(lesson.durationSeconds),
    recordedOn: lesson.recordedOn ? lesson.recordedOn.toISOString().slice(0, 10) : "",
    status: lesson.status,
    thumbnailUrl: lesson.thumbnailMediaId && media.get(lesson.thumbnailMediaId) ? `/media/${lesson.thumbnailMediaId}` : "",
  }));

  return (
    <main>
      <LessonsNav />
      <h1 className="font-serif text-4xl text-navy">עריכת סדרת שיעורים</h1>
      {query.saved ? <p role="status" className="mt-4 border border-teal/30 bg-teal-soft px-4 py-3 text-sm">הסדרה נשמרה. אפשר להוסיף שיעורים.</p> : null}
      {query.copied ? <p role="status" className="mt-4 border border-teal/30 bg-teal-soft px-4 py-3 text-sm">נוצרה טיוטה משוכפלת. היא אינה גלויה לציבור.</p> : null}
      <div className="mt-8 max-w-3xl">
        <SeriesForm series={draft} categories={categories.map((category) => ({ id: category.id, name: category.name }))} />
      </div>
      <LessonManager seriesId={series.id} lessons={lessons} existingIds={series.lessons.map((lesson) => lesson.youtubeId)} />
    </main>
  );
}
