import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { getArticleBySlug, relatedArticles } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { embedSrc } from "@/lib/security";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(decodeURIComponent(slug));
  if (!article || article.status !== "PUBLISHED") return { title: "מאמר", robots: { index: false, follow: false } };
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    alternates: { canonical: `/מאמרים/${article.slug}` },
    openGraph: { type: "article", title: article.title, description: article.excerpt },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const settings = await getSettings();
  if (!settings.nav.articles) notFound();
  const { slug } = await params;
  const article = await getArticleBySlug(decodeURIComponent(slug));
  const admin = await getCurrentAdmin();
  if (!article || (article.status !== "PUBLISHED" && !admin)) notFound();
  const [related, cover] = await Promise.all([
    relatedArticles(article.id, article.categoryId),
    article.coverMediaId ? db.media.findUnique({ where: { id: article.coverMediaId } }) : Promise.resolve(null),
  ]);
  const video = embedSrc(article.videoUrl);
  const jsonLd = article.status === "PUBLISHED"
    ? {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        inLanguage: "he",
        datePublished: article.publishedAt?.toISOString(),
        author: { "@type": "Person", name: settings.siteName },
      }
    : null;

  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      {jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /> : null}
      {article.status !== "PUBLISHED" ? <p className="mb-6 bg-gold/20 px-4 py-2 text-sm">טיוטה — אינו גלוי לציבור</p> : null}
      <nav aria-label="פירורי לחם" className="text-sm text-muted">
        <Link href="/">דף הבית</Link>
        <span className="px-2" aria-hidden="true">‹</span>
        <Link href="/מאמרים">מאמרים ושיעורים</Link>
      </nav>
      <p className="mt-8 text-sm text-muted">{formatDate(article.publishedAt || article.updatedAt)}{article.category ? ` · ${article.category.name}` : ""}</p>
      <h1 className="mt-3 font-serif text-4xl leading-tight text-navy sm:text-5xl">{article.title}</h1>
      {article.excerpt ? <p className="mt-5 text-lg leading-8 text-muted">{article.excerpt}</p> : null}
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/media/${cover.id}`} alt={cover.alt || ""} className="mt-8 aspect-[16/9] w-full object-cover" />
      ) : null}
      <div className="prose-site mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(article.body) }} />
      {video ? (
        <div className="mt-8 aspect-video">
          <iframe src={video} title={article.title} className="h-full w-full border-0" allow="encrypted-media; picture-in-picture" allowFullScreen />
        </div>
      ) : null}
      {article.documentPath && article.status === "PUBLISHED" ? (
        <p className="mt-8"><a className="underline" href={`/documents/${article.id}`}>{article.documentName || "הורדת מסמך"}</a></p>
      ) : null}
      {article.tags.length > 0 ? <p className="mt-8 text-sm text-muted">{article.tags.join(" · ")}</p> : null}
      {related.length > 0 ? (
        <aside className="mt-12 border-t border-line pt-6">
          <h2 className="font-serif text-2xl text-navy">עוד באותו תחום</h2>
          <ul className="mt-4 space-y-3">
            {related.map((item) => (
              <li key={item.id}><Link className="text-navy underline decoration-gold underline-offset-4" href={`/מאמרים/${item.slug}`}>{item.title}</Link></li>
            ))}
          </ul>
        </aside>
      ) : null}
    </article>
  );
}
