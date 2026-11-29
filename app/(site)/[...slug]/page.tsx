import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AboutPage, { generateMetadata as aboutMetadata } from "@/components/site/pages/about";
import ArticlePage, { generateMetadata as articleMetadata } from "@/components/site/pages/article";
import ArticlesPage, { metadata as articlesMetadata } from "@/components/site/pages/articles";
import ContactPage, { generateMetadata as contactMetadata } from "@/components/site/pages/contact";
import { ContentView } from "@/components/site/content-view";
import QuestionPage, { generateMetadata as questionMetadata } from "@/components/site/pages/question";
import QuestionsPage, { metadata as questionsMetadata } from "@/components/site/pages/questions";
import BooksPage, { booksMetadata } from "@/components/site/pages/books";
import LessonsLibraryPage, { lessonsMetadata } from "@/components/site/pages/lessons";
import LessonSeriesPage, { lessonSeriesMetadata } from "@/components/site/pages/lesson-series";
import { getCurrentAdmin } from "@/lib/auth";
import { getPage, listChildPages } from "@/lib/content";
import { sectionKeyForPath } from "@/lib/nav";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

async function resolve(params: Promise<{ slug: string[] }>) {
  const { slug } = await params;
  return slug.map((part) => decodeURIComponent(part)).join("/");
}

function tail(path: string, prefix: string) {
  const value = path.slice(prefix.length);
  if (!value || value.includes("/")) return null;
  return value;
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const path = await resolve(params);
  const query = await searchParams;
  if (path === "אודות") return aboutMetadata();
  if (path === "צור-קשר") return contactMetadata();
  if (path === "מאמרים") return articlesMetadata;
  const articleSlug = path.startsWith("מאמרים/") ? tail(path, "מאמרים/") : null;
  if (path.startsWith("מאמרים/")) {
    return articleSlug ? articleMetadata({ params: Promise.resolve({ slug: articleSlug }) }) : { title: "מאמר", robots: { index: false, follow: false } };
  }
  if (path === "שיעורי-תורה") return lessonsMetadata();
  if (path === "ספרי-הרב") return booksMetadata();
  if (path.startsWith("שיעורי-תורה/")) {
    const rest = path.slice("שיעורי-תורה/".length).split("/");
    if (rest.length > 2 || !rest[0]) return { title: "השיעור אינו זמין", robots: { index: false, follow: false } };
    return lessonSeriesMetadata(rest[0], rest[1], one(query.preview) === "1");
  }
  if (path === "שאלות-ותשובות") return questionsMetadata;
  const questionSlug = path.startsWith("שאלות-ותשובות/") ? tail(path, "שאלות-ותשובות/") : null;
  if (path.startsWith("שאלות-ותשובות/")) {
    return questionSlug ? questionMetadata({ params: Promise.resolve({ slug: questionSlug }) }) : { title: "שאלה", robots: { index: false, follow: false } };
  }
  const page = await getPage(path);
  if (!page) return { title: "העמוד אינו נמצא", robots: { index: false, follow: false } };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.summary,
    alternates: { canonical: `/${page.slug}` },
    robots: page.published ? undefined : { index: false, follow: false },
  };
}

export default async function DynamicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const path = await resolve(params);
  const query = await searchParams;
  const filters = Promise.resolve({ q: one(query.q), category: one(query.category) });

  if (path === "אודות") return <AboutPage />;
  if (path === "צור-קשר") return <ContactPage />;
  if (path === "מאמרים") return <ArticlesPage searchParams={filters} />;
  if (path.startsWith("מאמרים/")) {
    const slug = tail(path, "מאמרים/");
    if (!slug) notFound();
    return <ArticlePage params={Promise.resolve({ slug })} />;
  }
  if (path === "שיעורי-תורה") return <LessonsLibraryPage searchParams={Promise.resolve({ q: one(query.q), category: one(query.category), page: one(query.page) })} />;
  if (path === "ספרי-הרב") return <BooksPage />;
  if (path.startsWith("שיעורי-תורה/")) {
    const rest = path.slice("שיעורי-תורה/".length).split("/");
    if (rest.length > 2 || !rest[0]) notFound();
    return <LessonSeriesPage seriesSlug={rest[0]} lessonSlug={rest[1]} previewRequested={one(query.preview) === "1"} />;
  }
  if (path === "שאלות-ותשובות") return <QuestionsPage searchParams={filters} />;
  if (path.startsWith("שאלות-ותשובות/")) {
    const slug = tail(path, "שאלות-ותשובות/");
    if (!slug) notFound();
    return <QuestionPage params={Promise.resolve({ slug })} />;
  }

  const [page, settings, admin] = await Promise.all([getPage(path), getSettings(), getCurrentAdmin()]);
  if (!page) notFound();
  const section = sectionKeyForPath(path);
  if (section && !settings.nav[section]) notFound();
  if (!page.published && !admin) notFound();
  const children = page.parentSlug ? [] : await listChildPages(page.slug);
  const parent = page.parentSlug ? await getPage(page.parentSlug) : null;
  const crumbs = [
    { href: "/", label: "דף הבית" },
    ...(parent ? [{ href: `/${parent.slug}`, label: parent.kicker || parent.title }] : []),
    { href: `/${page.slug}`, label: page.title },
  ];
  return (
    <>
      {!page.published ? <p className="bg-gold/20 px-5 py-2 text-center text-sm">טיוטה — העמוד אינו גלוי לציבור</p> : null}
      <ContentView page={page} childrenPages={children} crumbs={crumbs} />
    </>
  );
}
