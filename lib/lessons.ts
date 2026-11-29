import type { ContentStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function listLessonCategories() {
  return db.category.findMany({ where: { kind: "lesson" }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
}

export async function listAdminSeries(filters: { q?: string; status?: ContentStatus; categoryId?: string }) {
  const q = filters.q?.trim() ?? "";
  return db.lessonSeries.findMany({
    where: {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      lessons: { select: { id: true, status: true, durationSeconds: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
  });
}

export async function getSeriesForEdit(id: string) {
  return db.lessonSeries.findUnique({
    where: { id },
    include: { lessons: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
  });
}

const publicSeriesWhere = (filters: { q?: string; categorySlug?: string }): Prisma.LessonSeriesWhereInput => {
  const q = filters.q?.trim() ?? "";
  return {
    status: "PUBLISHED",
    ...(filters.categorySlug ? { category: { slug: filters.categorySlug, kind: "lesson" } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { lessons: { some: { status: "PUBLISHED", OR: [{ title: { contains: q, mode: "insensitive" } }, { summary: { contains: q, mode: "insensitive" } }] } } },
          ],
        }
      : {}),
  };
};

export async function listPublicSeries(filters: { q?: string; categorySlug?: string; page?: number; pageSize?: number }) {
  const pageSize = filters.pageSize ?? 9;
  const page = Math.max(1, filters.page ?? 1);
  const where = publicSeriesWhere(filters);
  const [total, series] = await Promise.all([
    db.lessonSeries.count({ where }),
    db.lessonSeries.findMany({
      where,
      include: {
        category: true,
        lessons: { where: { status: "PUBLISHED" }, select: { id: true, durationSeconds: true } },
      },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { total, page, pageSize, series };
}

export async function listFeaturedSeries(limit = 3) {
  return db.lessonSeries.findMany({
    where: { status: "PUBLISHED", featured: true },
    include: {
      category: true,
      lessons: { where: { status: "PUBLISHED" }, select: { id: true, durationSeconds: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    take: limit,
  });
}

export async function listRecentPublicLessons(limit = 6) {
  return db.lesson.findMany({
    where: { status: "PUBLISHED", series: { status: "PUBLISHED" } },
    include: { series: { include: { category: true } } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export async function getSeriesBySlug(slug: string) {
  return db.lessonSeries.findUnique({
    where: { slug },
    include: {
      category: true,
      lessons: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });
}

export async function listRelatedSeries(seriesId: string, categoryId: string | null) {
  return db.lessonSeries.findMany({
    where: {
      id: { not: seriesId },
      status: "PUBLISHED",
      ...(categoryId ? { categoryId } : {}),
    },
    include: { category: true, lessons: { where: { status: "PUBLISHED" }, select: { id: true, durationSeconds: true } } },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    take: 3,
  });
}

export async function mediaByIds(ids: Array<string | null | undefined>) {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))];
  if (unique.length === 0) return new Map<string, { id: string; alt: string }>();
  const rows = await db.media.findMany({ where: { id: { in: unique } }, select: { id: true, alt: true } });
  return new Map(rows.map((row) => [row.id, row]));
}
