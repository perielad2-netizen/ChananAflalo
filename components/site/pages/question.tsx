import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getQuestionBySlug, relatedQuestions } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const question = await getQuestionBySlug(decodeURIComponent(slug));
  if (!question || question.status !== "PUBLISHED") return { title: "שאלה", robots: { index: false, follow: false } };
  return { title: question.seoTitle || question.title, description: question.seoDescription || question.title, alternates: { canonical: `/שאלות-ותשובות/${question.slug}` } };
}

export default async function QuestionPage({ params }: { params: Promise<{ slug: string }> }) {
  const settings = await getSettings();
  if (!settings.nav.sheelot) notFound();
  const { slug } = await params;
  const question = await getQuestionBySlug(decodeURIComponent(slug));
  const admin = await getCurrentAdmin();
  if (!question || (question.status !== "PUBLISHED" && !admin)) notFound();
  const related = await relatedQuestions(question.id, question.categoryId);

  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      {question.status !== "PUBLISHED" ? <p className="mb-6 bg-gold/20 px-4 py-2 text-sm">טיוטה — אינו גלוי לציבור</p> : null}
      <nav aria-label="פירורי לחם" className="text-sm text-muted">
        <Link href="/שאלות-ותשובות">שאלות ותשובות</Link>
      </nav>
      <p className="mt-8 text-sm text-muted">{formatDate(question.publishedAt || question.updatedAt)}{question.category ? ` · ${question.category.name}` : ""}</p>
      <h1 className="mt-3 font-serif text-4xl leading-tight text-navy">{question.title}</h1>
      <div className="prose-site mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(question.answer) }} />
      {related.length > 0 ? (
        <aside className="mt-12 border-t border-line pt-6">
          <h2 className="font-serif text-2xl text-navy">שאלות קרובות</h2>
          <ul className="mt-4 space-y-3">
            {related.map((item) => (
              <li key={item.id}><Link className="underline decoration-gold underline-offset-4" href={`/שאלות-ותשובות/${item.slug}`}>{item.title}</Link></li>
            ))}
          </ul>
        </aside>
      ) : null}
    </article>
  );
}
