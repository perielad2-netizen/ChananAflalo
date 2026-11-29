import Link from "next/link";
import { db } from "@/lib/db";

export default async function DashboardPage() {
  const [newInquiries, draftArticles, publishedArticles, draftQuestions, publishedQuestions, draftSeries, publishedSeries, draftBooks, publishedBooks] = await Promise.all([
    db.inquiry.count({ where: { status: "NEW" } }),
    db.article.count({ where: { status: "DRAFT" } }),
    db.article.count({ where: { status: "PUBLISHED" } }),
    db.question.count({ where: { status: "DRAFT" } }),
    db.question.count({ where: { status: "PUBLISHED" } }),
    db.lessonSeries.count({ where: { status: "DRAFT" } }),
    db.lessonSeries.count({ where: { status: "PUBLISHED" } }),
    db.book.count({ where: { status: "DRAFT" } }),
    db.book.count({ where: { status: "PUBLISHED" } }),
  ]);
  const cards = [
    ["פניות חדשות", newInquiries, "/admin/inquiries"],
    ["סדרות שיעורים בטיוטה", draftSeries, "/admin/lessons"],
    ["סדרות שיעורים שפורסמו", publishedSeries, "/admin/lessons"],
    ["ספרים בטיוטה", draftBooks, "/admin/books"],
    ["ספרים שפורסמו", publishedBooks, "/admin/books"],
    ["מאמרים בטיוטה", draftArticles, "/admin/articles"],
    ["מאמרים שפורסמו", publishedArticles, "/admin/articles"],
    ["שאלות בטיוטה", draftQuestions, "/admin/questions"],
    ["שאלות שפורסמו", publishedQuestions, "/admin/questions"],
  ] as const;

  return (
    <main>
      <h1 className="font-serif text-4xl text-navy">לוח בקרה</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">מכאן מעדכנים את תוכן האתר. פנייה אישית אינה מתפרסמת, וטיוטה אינה גלויה לציבור.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, count, href]) => (
          <li key={label}>
            <Link href={href} className="block rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
              <p className="text-sm text-muted">{label}</p>
              <p className="mt-2 font-serif text-4xl text-navy">{count}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
