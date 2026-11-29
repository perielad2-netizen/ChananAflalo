import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteArticle, saveArticle } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { AreaField, CheckField, TextField } from "@/components/admin/fields";
import { db } from "@/lib/db";

export default async function ArticleEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [article, categories] = await Promise.all([
    id === "new" ? Promise.resolve(null) : db.article.findUnique({ where: { id } }),
    db.category.findMany({ where: { kind: "article" }, orderBy: { sortOrder: "asc" } }),
  ]);
  if (id !== "new" && !article) notFound();
  return (
    <main className="max-w-3xl">
      <p className="text-sm"><Link href="/admin/articles" className="underline">מאמרים ושיעורים</Link></p>
      <h1 className="mt-3 font-serif text-4xl text-navy">{article ? "עריכת מאמר" : "מאמר חדש"}</h1>
      {article ? <p className="mt-3 text-sm"><Link className="underline" href={`/מאמרים/${article.slug}`}>תצוגה מקדימה</Link></p> : null}
      <div className="mt-6">
        <AdminForm action={saveArticle} multipart>
          {article ? <input type="hidden" name="id" value={article.id} /> : null}
          <TextField label="כותרת" name="title" defaultValue={article?.title ?? ""} />
          <TextField label="מזהה כתובת" name="slug" defaultValue={article?.slug ?? ""} />
          <AreaField label="תקציר" name="excerpt" defaultValue={article?.excerpt ?? ""} rows={3} />
          <AreaField label="תוכן ב־Markdown" name="body" defaultValue={article?.body ?? ""} rows={16} />
          <label className="block">
            <span className="text-sm">קטגוריה</span>
            <select name="categoryId" defaultValue={article?.categoryId ?? ""} className="mt-2 h-11 w-full border border-line bg-white px-3">
              <option value="">ללא</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <TextField label="תגיות מופרדות בפסיק" name="tags" defaultValue={article?.tags.join(", ") ?? ""} />
          <label className="block">
            <span className="text-sm">מצב</span>
            <select name="status" defaultValue={article?.status ?? "DRAFT"} className="mt-2 h-11 w-full border border-line bg-white px-3">
              <option value="DRAFT">טיוטה</option>
              <option value="PUBLISHED">פורסם</option>
            </select>
          </label>
          <TextField label="קישור וידאו מאושר" name="videoUrl" defaultValue={article?.videoUrl ?? ""} />
          <label className="block text-sm">תמונת שער<input name="cover" type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full" /></label>
          <TextField label="טקסט חלופי לתמונה" name="coverAlt" />
          {article?.coverMediaId ? <CheckField label="הסרת תמונת השער" name="removeCover" /> : null}
          <label className="block text-sm">מסמך PDF<input name="document" type="file" accept="application/pdf" className="mt-2 block w-full" /></label>
          {article?.documentPath ? <CheckField label="הסרת המסמך" name="removeDocument" /> : null}
          <TextField label="כותרת SEO" name="seoTitle" defaultValue={article?.seoTitle ?? ""} />
          <AreaField label="תיאור SEO" name="seoDescription" defaultValue={article?.seoDescription ?? ""} rows={3} />
        </AdminForm>
      </div>
      {article ? (
        <form action={deleteArticle} className="mt-8 border-t border-line pt-6">
          <input type="hidden" name="id" value={article.id} />
          <button className="text-sm text-danger underline">מחיקת המאמר</button>
        </form>
      ) : null}
    </main>
  );
}
