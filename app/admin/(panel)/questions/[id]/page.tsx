import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteQuestion, saveQuestion } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { AreaField, TextField } from "@/components/admin/fields";
import { db } from "@/lib/db";

export default async function QuestionEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [question, categories] = await Promise.all([
    id === "new" ? Promise.resolve(null) : db.question.findUnique({ where: { id } }),
    db.category.findMany({ where: { kind: "question" }, orderBy: { sortOrder: "asc" } }),
  ]);
  if (id !== "new" && !question) notFound();
  return (
    <main className="max-w-3xl">
      <p className="text-sm"><Link href="/admin/questions" className="underline">שאלות ותשובות</Link></p>
      <h1 className="mt-3 font-serif text-4xl text-navy">{question ? "עריכת שאלה" : "שאלה ציבורית חדשה"}</h1>
      {question ? <p className="mt-3 text-sm"><Link className="underline" href={`/שאלות-ותשובות/${question.slug}`}>תצוגה מקדימה</Link></p> : null}
      <div className="mt-6">
        <AdminForm action={saveQuestion}>
          {question ? <input type="hidden" name="id" value={question.id} /> : null}
          <TextField label="השאלה" name="title" defaultValue={question?.title ?? ""} />
          <TextField label="מזהה כתובת" name="slug" defaultValue={question?.slug ?? ""} />
          <AreaField label="תשובה ב־Markdown" name="answer" defaultValue={question?.answer ?? ""} rows={14} />
          <label className="block">
            <span className="text-sm">קטגוריה</span>
            <select name="categoryId" defaultValue={question?.categoryId ?? ""} className="mt-2 h-11 w-full border border-line bg-white px-3">
              <option value="">ללא</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-sm">מצב</span>
            <select name="status" defaultValue={question?.status ?? "DRAFT"} className="mt-2 h-11 w-full border border-line bg-white px-3">
              <option value="DRAFT">טיוטה</option>
              <option value="PUBLISHED">פורסם</option>
            </select>
          </label>
          <TextField label="כותרת SEO" name="seoTitle" defaultValue={question?.seoTitle ?? ""} />
          <AreaField label="תיאור SEO" name="seoDescription" defaultValue={question?.seoDescription ?? ""} rows={3} />
        </AdminForm>
      </div>
      {question ? (
        <form action={deleteQuestion} className="mt-8">
          <input type="hidden" name="id" value={question.id} />
          <button className="text-sm text-danger underline">מחיקת השאלה</button>
        </form>
      ) : null}
    </main>
  );
}
