import Link from "next/link";
import { saveCategory } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { TextField } from "@/components/admin/fields";
import { db } from "@/lib/db";
import { CONTENT_STATUS_LABELS } from "@/lib/format";

export default async function ArticlesAdmin({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const query = await searchParams;
  const status = query.status === "DRAFT" || query.status === "PUBLISHED" ? query.status : undefined;
  const q = query.q?.trim() ?? "";
  const articles = await db.article.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    },
    include: { category: true },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <main>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl text-navy">מאמרים ושיעורים</h1>
        <Link href="/admin/articles/new" className="inline-flex h-11 items-center bg-navy px-4 text-sm text-ivory">מאמר חדש</Link>
      </div>
      <form className="mt-6 flex flex-wrap gap-3" action="/admin/articles">
        <input name="q" defaultValue={q} placeholder="חיפוש לפי כותרת" className="h-11 min-w-52 border border-line bg-white px-3" />
        <select name="status" defaultValue={status ?? ""} className="h-11 border border-line bg-white px-3">
          <option value="">הכול</option>
          <option value="DRAFT">טיוטות</option>
          <option value="PUBLISHED">פורסמו</option>
        </select>
        <button className="h-11 border border-navy px-4">סינון</button>
      </form>
      <ul className="mt-6 divide-y divide-line border-y border-line bg-white">
        {articles.map((article) => (
          <li key={article.id} className="flex items-center justify-between gap-4 px-4 py-4">
            <div>
              <p className="text-xs text-muted">{CONTENT_STATUS_LABELS[article.status]}{article.category ? ` · ${article.category.name}` : ""}</p>
              <p className="font-serif text-xl">{article.title}</p>
            </div>
            <Link className="text-sm underline" href={`/admin/articles/${article.id}`}>עריכה</Link>
          </li>
        ))}
      </ul>
      <section className="mt-10 max-w-md">
        <h2 className="font-serif text-2xl">קטגוריה חדשה</h2>
        <div className="mt-4">
          <AdminForm action={saveCategory} submitLabel="הוספה">
            <input type="hidden" name="kind" value="article" />
            <TextField label="שם הקטגוריה" name="name" />
          </AdminForm>
        </div>
      </section>
    </main>
  );
}
