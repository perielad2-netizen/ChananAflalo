import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listCategories, listPublishedArticles } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "מאמרים ושיעורים",
  description: "מאמרים ושיעורים שאושרו לפרסום. טיוטות אינן מוצגות.",
  alternates: { canonical: "/מאמרים" },
};

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const settings = await getSettings();
  if (!settings.nav.articles) notFound();
  const query = await searchParams;
  const q = query.q?.trim() ?? "";
  const category = query.category?.trim() ?? "";
  const [articles, categories] = await Promise.all([
    listPublishedArticles({ q, category }),
    listCategories("article"),
  ]);

  return (
    <main className="mx-auto max-w-4xl px-5 py-14">
      <h1 className="text-center font-serif text-5xl text-navy">מאמרים ושיעורים</h1>
      <p className="mx-auto mt-4 max-w-2xl text-center leading-8 text-muted">מתפרסם כאן רק תוכן שעבר עיון. כותרות שנשמרו כטיוטה אינן גלויות.</p>
      <form className="mt-8 flex flex-col gap-3 sm:flex-row" action="/מאמרים">
        <label className="flex-1">
          <span className="sr-only">חיפוש</span>
          <input name="q" defaultValue={q} placeholder="חיפוש במאמרים" className="h-12 w-full border-b border-line bg-transparent" />
        </label>
        <button className="h-12 bg-navy px-5 text-ivory">חיפוש</button>
      </form>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link href="/מאמרים" className={!category ? "underline decoration-gold underline-offset-4" : ""}>הכול</Link>
        {categories.map((item) => (
          <Link key={item.id} href={`/מאמרים?category=${item.slug}`} className={category === item.slug ? "underline decoration-gold underline-offset-4" : ""}>
            {item.name}
          </Link>
        ))}
      </div>
      {articles.length === 0 ? (
        <p className="mt-12 border border-line bg-paper px-6 py-8 leading-8">טרם פורסמו מאמרים. חומר שנמצא בעריכה יוצג כאן רק לאחר אישור.</p>
      ) : (
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {articles.map((article) => (
            <li key={article.id} className="py-6">
              <p className="text-sm text-muted">{formatDate(article.publishedAt)}{article.category ? ` · ${article.category.name}` : ""}</p>
              <h2 className="mt-2 font-serif text-3xl text-navy"><Link href={`/מאמרים/${article.slug}`}>{article.title}</Link></h2>
              {article.excerpt ? <p className="mt-3 leading-8">{article.excerpt}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
