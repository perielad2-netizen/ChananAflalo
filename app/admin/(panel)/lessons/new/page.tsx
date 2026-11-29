import { LessonsNav } from "@/components/admin/lessons-nav";
import { SeriesForm } from "@/components/admin/series-form";
import { listLessonCategories } from "@/lib/lessons";

export default async function NewLessonSeriesPage() {
  const categories = await listLessonCategories();
  return (
    <main>
      <LessonsNav />
      <h1 className="font-serif text-4xl text-navy">סדרת שיעורים חדשה</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">ממלאים את פרטי הסדרה ומוסיפים את הסרטונים לפני השמירה. אפשר להוסיף עוד סרטונים גם אחר כך.</p>
      <div className="mt-8 max-w-3xl">
        <SeriesForm series={null} categories={categories.map((category) => ({ id: category.id, name: category.name }))} />
      </div>
    </main>
  );
}
