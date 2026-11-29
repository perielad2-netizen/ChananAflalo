import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/env";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSettings();
  if (!settings.allowIndexing) return [];
  const base = siteUrl();
  const [pages, articles, questions] = await Promise.all([
    db.page.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.article.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.question.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
  ]);
  return [
    { url: base, lastModified: new Date() },
    { url: `${base}/אודות` },
    { url: `${base}/מאמרים` },
    { url: `${base}/שאלות-ותשובות` },
    { url: `${base}/צור-קשר` },
    ...pages.map((page) => ({ url: `${base}/${page.slug}`, lastModified: page.updatedAt })),
    ...articles.map((article) => ({ url: `${base}/מאמרים/${article.slug}`, lastModified: article.updatedAt })),
    ...questions.map((question) => ({ url: `${base}/שאלות-ותשובות/${question.slug}`, lastModified: question.updatedAt })),
  ];
}
