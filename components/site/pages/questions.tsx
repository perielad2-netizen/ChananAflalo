import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listCategories, listPublishedQuestions } from "@/lib/content";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "שאלות ותשובות בהלכה",
  description: "שאלות ותשובות שאושרו לפרסום. פנייה אישית אינה מתפרסמת מאליה.",
  alternates: { canonical: "/שאלות-ותשובות" },
};

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const settings = await getSettings();
  if (!settings.nav.sheelot) notFound();
  const query = await searchParams;
  const q = query.q?.trim() ?? "";
  const category = query.category?.trim() ?? "";
  const [questions, categories] = await Promise.all([
    listPublishedQuestions({ q, category }),
    listCategories("question"),
  ]);

  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-center font-serif text-4xl text-navy sm:text-5xl">שאלות ותשובות בהלכה</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center leading-8 text-muted">מתפרסמות כאן רק שאלות שעברו עיון ונוסחו בלא פרטים מזהים. פנייה אישית אינה הופכת מאליה לשאלה ציבורית.</p>
      <form action="/שאלות-ותשובות" className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">חיפוש</span>
          <input name="q" defaultValue={q} placeholder="חיפוש בשאלות" className="h-12 w-full border-b border-line bg-transparent" />
        </label>
        <button className="h-12 bg-navy px-5 text-ivory">חיפוש</button>
      </form>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link href="/שאלות-ותשובות" className={!category ? "underline decoration-gold underline-offset-4" : ""}>הכול</Link>
        {categories.map((item) => (
          <Link key={item.id} href={`/שאלות-ותשובות?category=${item.slug}`} className={category === item.slug ? "underline decoration-gold underline-offset-4" : ""}>{item.name}</Link>
        ))}
      </div>
      {questions.length === 0 ? (
        <div className="mt-12 border border-line bg-paper px-6 py-8 leading-8">
          <p>טרם פורסמו שאלות ותשובות.</p>
          <p className="mt-3">לבירור אישי אפשר לפנות לבית ההוראה. הפנייה נשמרת בנפרד ואינה מוצגת כאן.</p>
          <Link href="/צור-קשר" className="mt-4 inline-flex text-navy underline decoration-gold underline-offset-4">שליחת פנייה אישית</Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {questions.map((question) => (
            <li key={question.id}>
              <Link href={`/שאלות-ותשובות/${question.slug}`} className="flex items-baseline justify-between gap-4 py-5">
                <span className="font-serif text-2xl text-navy">{question.title}</span>
                <span className="text-sm text-gold-deep">לקריאה</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
