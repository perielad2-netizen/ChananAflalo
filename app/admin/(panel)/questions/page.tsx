import Link from "next/link";
import { saveCategory } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { TextField } from "@/components/admin/fields";
import { db } from "@/lib/db";
import { CONTENT_STATUS_LABELS } from "@/lib/format";

export default async function QuestionsAdmin() {
  const questions = await db.question.findMany({ include: { category: true }, orderBy: { updatedAt: "desc" } });
  return (
    <main>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl text-navy">שאלות ותשובות</h1>
        <Link href="/admin/questions/new" className="inline-flex h-11 items-center bg-navy px-4 text-sm text-ivory">שאלה חדשה</Link>
      </div>
      <p className="mt-3 max-w-2xl leading-8 text-muted">שאלה ציבורית נוצרת כאן בנפרד. פנייה אישית אינה מועתקת לכאן.</p>
      {questions.length === 0 ? <p className="mt-8 border border-line bg-white px-4 py-6">אין עדיין שאלות ציבוריות.</p> : null}
      <ul className="mt-6 divide-y divide-line border-y border-line bg-white">
        {questions.map((question) => (
          <li key={question.id} className="flex items-center justify-between gap-4 px-4 py-4">
            <div>
              <p className="text-xs text-muted">{CONTENT_STATUS_LABELS[question.status]}</p>
              <p className="font-serif text-xl">{question.title}</p>
            </div>
            <Link className="text-sm underline" href={`/admin/questions/${question.id}`}>עריכה</Link>
          </li>
        ))}
      </ul>
      <section className="mt-10 max-w-md">
        <h2 className="font-serif text-2xl">קטגוריה חדשה</h2>
        <div className="mt-4">
          <AdminForm action={saveCategory} submitLabel="הוספה">
            <input type="hidden" name="kind" value="question" />
            <TextField label="שם הקטגוריה" name="name" />
          </AdminForm>
        </div>
      </section>
    </main>
  );
}
