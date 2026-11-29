import type { ContentStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { readStringList } from "@/lib/nav";

export async function getPage(slug: string) {
  return db.page.findUnique({ where: { slug } });
}

export async function listChildPages(parentSlug: string) {
  return db.page.findMany({
    where: { parentSlug, published: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}

export async function getHubPages() {
  const slugs = ["בית-ההוראה", "הלכה-ורפואה", "בית-הדין"];
  const pages = await db.page.findMany({ where: { slug: { in: slugs }, published: true } });
  return slugs.map((slug) => pages.find((page) => page.slug === slug)).filter((page) => page !== undefined);
}

export function pageTopics(value: unknown) {
  return readStringList(value);
}

export async function listPublishedArticles(filters: { q?: string; category?: string }) {
  const q = filters.q?.trim().slice(0, 80) ?? "";
  return db.article.findMany({
    where: {
      status: "PUBLISHED",
      ...(filters.category ? { category: { slug: filters.category } } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { excerpt: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { category: true },
    orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
    take: 60,
  });
}

export async function getArticleBySlug(slug: string) {
  return db.article.findUnique({ where: { slug }, include: { category: true } });
}

export async function relatedArticles(articleId: string, categoryId: string | null) {
  if (!categoryId) return [];
  return db.article.findMany({
    where: { status: "PUBLISHED", categoryId, id: { not: articleId } },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });
}

export async function listPublishedQuestions(filters: { q?: string; category?: string }) {
  const q = filters.q?.trim().slice(0, 80) ?? "";
  return db.question.findMany({
    where: {
      status: "PUBLISHED",
      ...(filters.category ? { category: { slug: filters.category } } : {}),
      ...(q
        ? {
            OR: [{ title: { contains: q, mode: "insensitive" } }, { answer: { contains: q, mode: "insensitive" } }],
          }
        : {}),
    },
    include: { category: true },
    orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
    take: 60,
  });
}

export async function getQuestionBySlug(slug: string) {
  return db.question.findUnique({ where: { slug }, include: { category: true } });
}

export async function relatedQuestions(questionId: string, categoryId: string | null) {
  if (!categoryId) return [];
  return db.question.findMany({
    where: { status: "PUBLISHED", categoryId, id: { not: questionId } },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });
}

export async function listCategories(kind: "article" | "question") {
  return db.category.findMany({ where: { kind }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
}

export function isPublished(status: ContentStatus) {
  return status === "PUBLISHED";
}

export async function countRecentInquiries(ipHash: string, contactHash: string, since: Date) {
  const [byIp, byContact] = await Promise.all([
    db.inquiry.count({ where: { ipHash, createdAt: { gte: since } } }),
    db.inquiry.count({ where: { contactHash, createdAt: { gte: since } } }),
  ]);
  return Math.max(byIp, byContact);
}
