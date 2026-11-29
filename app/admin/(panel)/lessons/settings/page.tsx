import { saveLessonPageSettings } from "@/app/actions/lessons";
import { AdminForm } from "@/components/admin/form";
import { AreaField, CheckField, TextField } from "@/components/admin/fields";
import { LessonsNav } from "@/components/admin/lessons-nav";
import { db } from "@/lib/db";
import { listLessonCategories } from "@/lib/lessons";
import { getSettings } from "@/lib/settings";

export default async function LessonSettingsPage() {
  const [settings, categories, series] = await Promise.all([
    getSettings(),
    listLessonCategories(),
    db.lessonSeries.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], select: { id: true, title: true, featured: true, sortOrder: true, status: true } }),
  ]);

  return (
    <main>
      <LessonsNav />
      <h1 className="font-serif text-4xl text-navy">הגדרות עמוד השיעורים</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">מכאן מעדכנים את העמוד הציבורי ואת המקטע בדף הבית, בלי לגעת בקוד האתר.</p>
      <div className="mt-8 max-w-3xl">
        <AdminForm action={saveLessonPageSettings} submitLabel="שמירת ההגדרות">
          <TextField label="כותרת העמוד" name="lessonsTitle" defaultValue={settings.lessonsTitle} />
          <TextField label="כותרת משנה" name="lessonsSubtitle" defaultValue={settings.lessonsSubtitle} />
          <AreaField label="טקסט מבוא" name="lessonsIntro" defaultValue={settings.lessonsIntro} rows={6} />
          <TextField label="כותרת הסדרות הנבחרות" name="lessonsFeaturedTitle" defaultValue={settings.lessonsFeaturedTitle} />
          <TextField label="כותרת השיעורים האחרונים" name="lessonsRecentTitle" defaultValue={settings.lessonsRecentTitle} />
          <TextField label="כותרת למנועי חיפוש" name="lessonsSeoTitle" defaultValue={settings.lessonsSeoTitle} />
          <AreaField label="תיאור למנועי חיפוש" name="lessonsSeoDescription" defaultValue={settings.lessonsSeoDescription} rows={3} />
          <TextField label="כותרת בדף הבית" name="homeLessonsTitle" defaultValue={settings.homeLessonsTitle} />
          <AreaField label="טקסט מבוא בדף הבית" name="homeLessonsIntro" defaultValue={settings.homeLessonsIntro} rows={3} />
          <CheckField label="הצגת עמוד השיעורים" name="lessonsVisible" defaultChecked={settings.lessonsVisible} />
          <CheckField label="הצגת שיעורים בדף הבית" name="showLessonsHome" defaultChecked={settings.showLessonsHome} />
          <fieldset className="space-y-4 border border-line p-4">
            <legend className="px-2 text-sm">סדרות נבחרות וסדר תצוגה</legend>
            {series.length === 0 ? <p className="text-sm text-muted">עדיין אין סדרות.</p> : null}
            {series.map((item) => (
              <div key={item.id} className="grid gap-3 border-b border-line pb-4 sm:grid-cols-[1fr_8rem] sm:items-center">
                <label className="flex items-center gap-3">
                  <input type="checkbox" name={`featured_${item.id}`} defaultChecked={item.featured} />
                  <span>{item.title}{item.status === "DRAFT" ? " (טיוטה)" : ""}</span>
                </label>
                <label>
                  <span className="sr-only">סדר תצוגה של {item.title}</span>
                  <input name={`order_${item.id}`} type="number" min={0} max={9999} defaultValue={item.sortOrder} className="h-11 w-full border border-line px-3" />
                </label>
              </div>
            ))}
          </fieldset>
          <fieldset className="space-y-4 border border-line p-4">
            <legend className="px-2 text-sm">סדר הקטגוריות</legend>
            {categories.map((category) => (
              <label key={category.id} className="grid gap-2 sm:grid-cols-[1fr_8rem] sm:items-center">
                <span>{category.name}</span>
                <input name={`category_${category.id}`} type="number" min={0} max={9999} defaultValue={category.sortOrder} className="h-11 w-full border border-line px-3" aria-label={`סדר ${category.name}`} />
              </label>
            ))}
          </fieldset>
        </AdminForm>
      </div>
    </main>
  );
}
