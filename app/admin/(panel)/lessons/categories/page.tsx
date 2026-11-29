import { deleteLessonCategory, saveLessonCategory } from "@/app/actions/lessons";
import { AdminForm } from "@/components/admin/form";
import { AreaField, TextField } from "@/components/admin/fields";
import { LessonsNav } from "@/components/admin/lessons-nav";
import { listLessonCategories } from "@/lib/lessons";

export default async function LessonCategoriesPage() {
  const categories = await listLessonCategories();
  return (
    <main>
      <LessonsNav />
      <h1 className="font-serif text-4xl text-navy">קטגוריות השיעורים</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">הקטגוריות משמשות רק את ספריית השיעורים. אפשר לשנות שמות, להוסיף ולמחוק קטגוריה שאין בה סדרות.</p>
      <ul className="mt-8 max-w-2xl space-y-6">
        {categories.map((category) => (
          <li key={category.id} className="border border-line bg-white p-5">
            <AdminForm action={saveLessonCategory} submitLabel="שמירת הקטגוריה">
              <input type="hidden" name="id" value={category.id} />
              <TextField label="שם הקטגוריה" name="name" defaultValue={category.name} />
              <AreaField label="תיאור" name="description" defaultValue={category.description} rows={3} />
              <TextField label="סדר תצוגה" name="sortOrder" type="number" defaultValue={String(category.sortOrder)} />
            </AdminForm>
            <div className="mt-4 border-t border-line pt-4">
              <AdminForm action={deleteLessonCategory} submitLabel="מחיקה">
                <input type="hidden" name="id" value={category.id} />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="confirm" />
                  <span>אני מאשר למחוק את הקטגוריה</span>
                </label>
              </AdminForm>
            </div>
          </li>
        ))}
      </ul>
      <section className="mt-10 max-w-2xl border border-line bg-paper p-5">
        <h2 className="font-serif text-2xl text-navy">קטגוריה חדשה</h2>
        <div className="mt-4">
          <AdminForm action={saveLessonCategory} submitLabel="הוספת קטגוריה">
            <TextField label="שם הקטגוריה" name="name" />
            <AreaField label="תיאור" name="description" rows={3} />
            <TextField label="סדר תצוגה" name="sortOrder" type="number" defaultValue="0" />
          </AdminForm>
        </div>
      </section>
    </main>
  );
}
