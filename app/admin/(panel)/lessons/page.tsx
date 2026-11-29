import Link from "next/link";
import { deleteSeries, duplicateSeries, setSeriesStatus } from "@/app/actions/lessons";
import { AdminForm } from "@/components/admin/form";
import { LessonsNav } from "@/components/admin/lessons-nav";
import { formatDateTime } from "@/lib/format";
import { listAdminSeries, listLessonCategories, mediaByIds } from "@/lib/lessons";

export default async function LessonsAdminPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; category?: string; deleted?: string }> }) {
  const query = await searchParams;
  const status = query.status === "DRAFT" || query.status === "PUBLISHED" ? query.status : undefined;
  const q = query.q?.trim() ?? "";
  const categoryId = query.category?.trim() ?? "";
  const [series, categories] = await Promise.all([
    listAdminSeries({ q, status, categoryId: categoryId || undefined }),
    listLessonCategories(),
  ]);
  const covers = await mediaByIds(series.map((item) => item.coverMediaId));

  return (
    <main>
      <LessonsNav />
      <div>
        <Link href="/admin/lessons/new" className="inline-flex h-12 w-full items-center justify-center gap-2 bg-navy px-5 text-ivory shadow-sm sm:w-auto sm:justify-start">
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          יצירת סדרת שיעורים
        </Link>
        <h1 className="mt-6 font-serif text-4xl text-navy">שיעורי תורה</h1>
        <p className="mt-3 max-w-2xl leading-8 text-muted">יוצרים סדרה, מוסיפים אליה סרטונים, ומפרסמים רק את מה שמוכן. טיוטה אינה מופיעה באתר.</p>
      </div>
      {query.deleted ? <p role="status" className="mt-6 border border-teal/30 bg-teal-soft px-4 py-3 text-sm">הסדרה נמחקה.</p> : null}
      <form className="mt-6 flex flex-wrap gap-3" action="/admin/lessons">
        <label>
          <span className="sr-only">חיפוש</span>
          <input name="q" defaultValue={q} placeholder="חיפוש לפי שם או תיאור" className="h-11 min-w-56 border border-line bg-white px-3" />
        </label>
        <label>
          <span className="sr-only">קטגוריה</span>
          <select name="category" defaultValue={categoryId} className="h-11 border border-line bg-white px-3">
            <option value="">כל הקטגוריות</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">מצב פרסום</span>
          <select name="status" defaultValue={status ?? ""} className="h-11 border border-line bg-white px-3">
            <option value="">הכול</option>
            <option value="DRAFT">טיוטות</option>
            <option value="PUBLISHED">פורסמו</option>
          </select>
        </label>
        <button className="h-11 border border-navy px-4">סינון</button>
      </form>
      {series.length === 0 ? (
        <p className="mt-8 border border-line bg-paper px-6 py-8 leading-8">אין סדרות שמתאימות לסינון. אפשר ליצור סדרה חדשה ולהוסיף אליה קישורי YouTube.</p>
      ) : (
        <ul className="mt-8 grid gap-5 lg:grid-cols-2">
          {series.map((item) => {
            const cover = item.coverMediaId ? covers.get(item.coverMediaId) : undefined;
            const publishedCount = item.lessons.filter((lesson) => lesson.status === "PUBLISHED").length;
            return (
              <li key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
                <div className="flex gap-4 p-4">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/media/${cover.id}`} alt="" className="aspect-video w-32 object-cover" />
                  ) : (
                    <div className="flex aspect-video w-32 items-center justify-center rounded-xl bg-[radial-gradient(circle_at_50%_40%,#243e5c,#14263d)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/brand/logo-given-vertical.png" alt="" className="h-12 w-auto rounded-md bg-ivory p-0.5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm text-muted">{item.status === "PUBLISHED" ? "פורסמה" : "טיוטה"}{item.featured ? " · מוצגת בעמוד הבית" : ""}{item.category ? ` · ${item.category.name}` : ""}</p>
                    <h2 className="mt-1 font-serif text-2xl text-navy">{item.title}</h2>
                    <p className="mt-2 text-sm text-muted">{item.lessons.length} שיעורים, מתוכם {publishedCount} מפורסמים</p>
                    <p className="mt-1 text-sm text-muted">עודכן {formatDateTime(item.updatedAt)}</p>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap gap-2 border-t border-line p-4">
                  <Link className="inline-flex h-10 items-center bg-navy px-3 text-sm text-ivory" href={`/admin/lessons/${item.id}`}>עריכה</Link>
                  <Link className="inline-flex h-10 items-center border border-line px-3 text-sm" href={`/שיעורי-תורה/${item.slug}?preview=1`} target="_blank">תצוגה מקדימה</Link>
                  <form action={duplicateSeries}>
                    <input type="hidden" name="id" value={item.id} />
                    <button className="h-10 border border-line px-3 text-sm">שכפול לטיוטה</button>
                  </form>
                  <form action={setSeriesStatus}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="status" value={item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                    <button className="h-10 border border-navy px-3 text-sm">{item.status === "PUBLISHED" ? "העברה לטיוטה" : "פרסום"}</button>
                  </form>
                </div>
                <div className="border-t border-line px-4 py-3">
                  <AdminForm action={deleteSeries} submitLabel="מחיקת הסדרה">
                    <input type="hidden" name="id" value={item.id} />
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="confirm" />
                      <span>אני מאשר למחוק את הסדרה ואת כל שיעוריה</span>
                    </label>
                  </AdminForm>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
