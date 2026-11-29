import Link from "next/link";
import { notFound } from "next/navigation";
import { savePage } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { AreaField, CheckField, TextField } from "@/components/admin/fields";
import { db } from "@/lib/db";
import { pageTopics } from "@/lib/content";

export default async function PageEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const page = id === "new" ? null : await db.page.findUnique({ where: { id } });
  if (id !== "new" && !page) notFound();
  return (
    <main className="max-w-3xl">
      <p className="text-sm"><Link href="/admin/pages" className="underline">תחומי פעילות</Link></p>
      <h1 className="mt-3 font-serif text-4xl text-navy">{page ? "עריכת עמוד" : "עמוד חדש"}</h1>
      {page?.published ? <p className="mt-3 text-sm"><Link className="underline" href={`/${page.slug}`}>תצוגה באתר</Link></p> : null}
      <div className="mt-6">
        <AdminForm action={savePage}>
          {page ? <input type="hidden" name="id" value={page.id} /> : null}
          <TextField label="כותרת" name="title" defaultValue={page?.title ?? ""} />
          <TextField label="מזהה כתובת" name="slug" defaultValue={page?.slug ?? ""} />
          <TextField label="כותרת עליונה קצרה" name="kicker" defaultValue={page?.kicker ?? ""} />
          <AreaField label="תקציר" name="summary" defaultValue={page?.summary ?? ""} rows={3} />
          <AreaField label="תוכן ב־Markdown" name="body" defaultValue={page?.body ?? ""} rows={14} />
          <label className="block">
            <span className="text-sm">מדור</span>
            <select name="section" defaultValue={page?.section ?? "general"} className="mt-2 h-11 w-full border border-line bg-white px-3">
              <option value="horaah">בית ההוראה</option>
              <option value="refuah">הלכה ורפואה</option>
              <option value="din">בית הדין</option>
              <option value="legal">משפטי</option>
              <option value="general">כללי</option>
            </select>
          </label>
          <TextField label="מזהה עמוד אב" name="parentSlug" defaultValue={page?.parentSlug ?? ""} />
          <TextField label="סדר" name="sortOrder" defaultValue={String(page?.sortOrder ?? 0)} />
          <AreaField label="נושאים, שורה לכל נושא" name="topics" defaultValue={pageTopics(page?.topics).join("\n")} rows={6} />
          <AreaField label="הבהרה" name="disclaimer" defaultValue={page?.disclaimer ?? ""} rows={3} />
          <TextField label="כותרת SEO" name="seoTitle" defaultValue={page?.seoTitle ?? ""} />
          <AreaField label="תיאור SEO" name="seoDescription" defaultValue={page?.seoDescription ?? ""} rows={3} />
          <CheckField label="מפורסם" name="published" defaultChecked={page?.published ?? false} />
          <CheckField label="ממתין לבדיקה משפטית" name="reviewPending" defaultChecked={page?.reviewPending ?? false} />
        </AdminForm>
      </div>
    </main>
  );
}
