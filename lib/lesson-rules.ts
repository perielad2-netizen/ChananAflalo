export const LESSON_SPEAKER = "הרב חנן אפללו";

export function seriesSearchText(title: string, summary: string) {
  return {
    seoTitle: title.slice(0, 180),
    seoDescription: summary.slice(0, 300),
  };
}

export type PublishState = "DRAFT" | "PUBLISHED";

export function isLessonPublic(seriesStatus: PublishState, lessonStatus: PublishState) {
  return seriesStatus === "PUBLISHED" && lessonStatus === "PUBLISHED";
}

export function publicLessonCount(seriesStatus: PublishState, lessons: { status: PublishState }[]) {
  if (seriesStatus !== "PUBLISHED") return 0;
  return lessons.filter((lesson) => lesson.status === "PUBLISHED").length;
}

export function seriesIsPublic(seriesStatus: PublishState, pageVisible: boolean) {
  return pageVisible && seriesStatus === "PUBLISHED";
}
