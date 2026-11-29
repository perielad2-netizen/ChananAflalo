"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { readText, type FormState } from "@/lib/forms";
import { parseDuration } from "@/lib/format";
import { saveImage } from "@/lib/media";
import { isSafeSlug, slugify } from "@/lib/security";
import { LESSON_SPEAKER, seriesSearchText } from "@/lib/lesson-rules";
import { isYoutubeId, parseYoutubeUrl } from "@/lib/youtube";

function refreshLessons(slug?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/שיעורי-תורה");
  if (slug) {
    revalidatePath(`/שיעורי-תורה/${slug}`);
  }
}

function fileOf(formData: FormData, key: string) {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

function readDate(value: string) {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return Number.NaN;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? Number.NaN : date;
}

async function uniqueSeriesSlug(title: string, currentId?: string) {
  const base = slugify(title) || "shiurim";
  let slug = isSafeSlug(base) ? base : "shiurim";
  for (let suffix = 2; suffix < 50; suffix += 1) {
    const existing = await db.lessonSeries.findUnique({ where: { slug } });
    if (!existing || existing.id === currentId) return slug;
    slug = `${base}-${suffix}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

function takeSlug(base: string, used: Set<string>) {
  const root = slugify(base) || "shiur";
  let slug = root;
  let suffix = 2;
  while (used.has(slug)) {
    slug = `${root}-${suffix}`;
    suffix += 1;
  }
  used.add(slug);
  return slug;
}

async function uniqueLessonSlug(seriesId: string, title: string, currentId?: string) {
  const used = new Set(
    (await db.lesson.findMany({ where: { seriesId }, select: { id: true, slug: true } }))
      .filter((lesson) => lesson.id !== currentId)
      .map((lesson) => lesson.slug),
  );
  return takeSlug(title, used);
}

async function lessonCategory(categoryId: string) {
  if (!categoryId) return null;
  const category = await db.category.findUnique({ where: { id: categoryId } });
  if (!category || category.kind !== "lesson") return undefined;
  return category;
}

export async function saveSeries(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const title = readText(formData, "title", 180);
  if (title.length < 2) return { ok: false, message: "יש להזין שם לסדרת השיעורים." };
  const summary = readText(formData, "summary", 500);
  const body = readText(formData, "body", 20_000);
  const search = seriesSearchText(title, summary);
  const categoryId = readText(formData, "categoryId", 40);
  const category = await lessonCategory(categoryId);
  if (category === undefined) return { ok: false, message: "הקטגוריה אינה שייכת לשיעורי תורה." };
  const sortOrder = Number(readText(formData, "sortOrder", 8) || "0");
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
    return { ok: false, message: "סדר התצוגה צריך להיות מספר בין 0 ל־9999." };
  }
  const featured = formData.get("featured") === "on";
  const publish = formData.get("intent") === "publish";
  const existing = id ? await db.lessonSeries.findUnique({ where: { id } }) : null;
  if (id && !existing) return { ok: false, message: "הסדרה לא נמצאה." };
  const draftVideos = existing ? null : draftLessons(formData);
  if (draftVideos && !draftVideos.ok) return draftVideos;
  const cover = fileOf(formData, "cover");
  let coverMediaId = existing?.coverMediaId ?? null;
  if (cover) {
    const saved = await saveImage(cover, title);
    if (!saved.ok) return saved;
    coverMediaId = saved.media.id;
  }
  const data = {
    title,
    summary,
    body,
    speaker: LESSON_SPEAKER,
    seoTitle: search.seoTitle,
    seoDescription: search.seoDescription,
    categoryId: category?.id ?? null,
    sortOrder,
    featured,
    coverMediaId,
    status: publish ? "PUBLISHED" as const : "DRAFT" as const,
    publishedAt: publish ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null,
  };
  if (!existing) {
    const slug = await uniqueSeriesSlug(title);
    const usedSlugs = new Set<string>();
    const created = await db.$transaction(async (tx) => {
      const series = await tx.lessonSeries.create({ data: { ...data, slug } });
      for (const [index, item] of (draftVideos?.items ?? []).entries()) {
        await tx.lesson.create({
          data: {
            seriesId: series.id,
            slug: takeSlug(item.title, usedSlugs),
            title: item.title,
            summary: item.summary,
            youtubeUrl: item.url,
            youtubeId: item.id,
            sortOrder: index,
            status: "DRAFT",
          },
        });
      }
      return series;
    });
    refreshLessons(created.slug);
    redirect(`/admin/lessons/${created.id}?saved=1`);
  }
  await db.lessonSeries.update({ where: { id: existing.id }, data });
  refreshLessons(existing.slug);
  return { ok: true, message: publish ? "הסדרה פורסמה. שיעורים בטיוטה נשארים חסויים." : "הסדרה נשמרה כטיוטה." };
}

export async function setSeriesStatus(formData: FormData) {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const series = await db.lessonSeries.findUnique({ where: { id } });
  if (!series) redirect("/admin/lessons");
  const publish = formData.get("status") === "PUBLISHED";
  await db.lessonSeries.update({
    where: { id },
    data: {
      status: publish ? "PUBLISHED" : "DRAFT",
      publishedAt: publish ? series.publishedAt ?? new Date() : series.publishedAt,
    },
  });
  refreshLessons(series.slug);
}

export async function duplicateSeries(formData: FormData) {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const source = await db.lessonSeries.findUnique({ where: { id }, include: { lessons: { orderBy: { sortOrder: "asc" } } } });
  if (!source) redirect("/admin/lessons");
  const title = `${source.title} (עותק)`.slice(0, 180);
  const created = await db.$transaction(async (tx) => {
    const copy = await tx.lessonSeries.create({
      data: {
        slug: await uniqueSeriesSlug(title),
        title,
        summary: source.summary,
        body: source.body,
        categoryId: source.categoryId,
        coverMediaId: source.coverMediaId,
        speaker: LESSON_SPEAKER,
        sortOrder: source.sortOrder,
        featured: false,
        status: "DRAFT",
        ...seriesSearchText(title, source.summary),
        publishedAt: null,
      },
    });
    for (const lesson of source.lessons) {
      await tx.lesson.create({
        data: {
          seriesId: copy.id,
          slug: lesson.slug,
          title: lesson.title,
          summary: lesson.summary,
          notes: lesson.notes,
          youtubeUrl: lesson.youtubeUrl,
          youtubeId: lesson.youtubeId,
          thumbnailMediaId: lesson.thumbnailMediaId,
          durationSeconds: lesson.durationSeconds,
          recordedOn: lesson.recordedOn,
          sortOrder: lesson.sortOrder,
          status: "DRAFT",
          publishedAt: null,
        },
      });
    }
    return copy;
  });
  refreshLessons(created.slug);
  redirect(`/admin/lessons/${created.id}?copied=1`);
}

export async function deleteSeries(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (formData.get("confirm") !== "on") return { ok: false, message: "יש לאשר את המחיקה במפורש." };
  const id = readText(formData, "id", 40);
  const series = await db.lessonSeries.findUnique({ where: { id } });
  if (!series) return { ok: false, message: "הסדרה לא נמצאה." };
  await db.lessonSeries.delete({ where: { id } });
  refreshLessons(series.slug);
  redirect("/admin/lessons?deleted=1");
}

export async function saveLesson(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const seriesId = readText(formData, "seriesId", 40);
  const series = await db.lessonSeries.findUnique({ where: { id: seriesId }, include: { lessons: true } });
  if (!series) return { ok: false, message: "הסדרה לא נמצאה." };
  const id = readText(formData, "id", 40);
  const existing = id ? series.lessons.find((lesson) => lesson.id === id) : undefined;
  if (id && !existing) return { ok: false, message: "השיעור לא נמצא." };
  const title = readText(formData, "title", 180);
  if (title.length < 2) return { ok: false, message: "יש להזין שם לשיעור." };
  const parsed = parseYoutubeUrl(readText(formData, "youtubeUrl", 500));
  if (!parsed.ok) return parsed;
  const clash = series.lessons.find((lesson) => lesson.youtubeId === parsed.id && lesson.id !== existing?.id);
  if (clash) return { ok: false, message: "הסרטון הזה כבר נמצא בסדרה." };
  const duration = parseDuration(readText(formData, "duration", 16));
  if (typeof duration === "number" && Number.isNaN(duration)) return { ok: false, message: "משך השיעור צריך להיות בדקות ושניות, למשל 45:00." };
  const recordedOn = readDate(readText(formData, "recordedOn", 12));
  if (typeof recordedOn === "number") return { ok: false, message: "תאריך השיעור אינו תקין." };
  const thumbnail = fileOf(formData, "thumbnail");
  let thumbnailMediaId = existing?.thumbnailMediaId ?? null;
  if (thumbnail) {
    const saved = await saveImage(thumbnail, title);
    if (!saved.ok) return saved;
    thumbnailMediaId = saved.media.id;
  }
  const publish = formData.get("intent") === "publish";
  const data = {
    title,
    summary: readText(formData, "summary", 1000),
    notes: readText(formData, "notes", 20_000),
    youtubeUrl: readText(formData, "youtubeUrl", 500),
    youtubeId: parsed.id,
    thumbnailMediaId,
    durationSeconds: duration,
    recordedOn,
    status: publish ? "PUBLISHED" as const : "DRAFT" as const,
    publishedAt: publish ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null,
  };
  if (!existing) {
    const sortOrder = series.lessons.reduce((max, lesson) => Math.max(max, lesson.sortOrder), -1) + 1;
    await db.lesson.create({
      data: { ...data, seriesId, sortOrder, slug: await uniqueLessonSlug(seriesId, title) },
    });
  } else {
    await db.lesson.update({ where: { id: existing.id }, data });
  }
  refreshLessons(series.slug);
  return { ok: true, message: publish ? "השיעור פורסם." : "השיעור נשמר כטיוטה." };
}

type BulkEntry = { url?: unknown; title?: unknown; summary?: unknown };

function draftLessons(formData: FormData): { ok: true; items: { url: string; id: string; title: string; summary: string }[] } | { ok: false; message: string } {
  const raw = readText(formData, "entries", 100_000);
  if (!raw) return { ok: true, items: [] };
  let entries: BulkEntry[];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) throw new Error("invalid");
    entries = parsed;
  } catch {
    return { ok: false, message: "רשימת הסרטונים אינה תקינה." };
  }
  if (entries.length > 50) return { ok: false, message: "ניתן להוסיף עד 50 סרטונים בפעם אחת." };
  const seen = new Set<string>();
  const items: { url: string; id: string; title: string; summary: string }[] = [];
  const errors: string[] = [];
  entries.forEach((entry, index) => {
    const line = index + 1;
    const url = typeof entry.url === "string" ? entry.url.trim() : "";
    const title = typeof entry.title === "string" ? entry.title.trim().slice(0, 180) : "";
    const summary = typeof entry.summary === "string" ? entry.summary.trim().slice(0, 1000) : "";
    const video = parseYoutubeUrl(url);
    if (!video.ok) {
      errors.push(`שורה ${line}: ${video.message}`);
      return;
    }
    if (seen.has(video.id)) {
      errors.push(`שורה ${line}: הסרטון כבר מופיע ברשימה.`);
      return;
    }
    if (title.length < 2) {
      errors.push(`שורה ${line}: יש להזין שם לשיעור.`);
      return;
    }
    seen.add(video.id);
    items.push({ url, id: video.id, title, summary });
  });
  if (errors.length > 0) return { ok: false, message: errors.slice(0, 6).join(" ") };
  return { ok: true, items };
}

export async function addLessonsBulk(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const seriesId = readText(formData, "seriesId", 40);
  const series = await db.lessonSeries.findUnique({ where: { id: seriesId }, include: { lessons: true } });
  if (!series) return { ok: false, message: "הסדרה לא נמצאה." };
  let entries: BulkEntry[];
  try {
    const parsed = JSON.parse(readText(formData, "entries", 50_000)) as unknown;
    if (!Array.isArray(parsed)) throw new Error("invalid");
    entries = parsed;
  } catch {
    return { ok: false, message: "רשימת הסרטונים אינה תקינה." };
  }
  if (entries.length === 0) return { ok: false, message: "לא נבחרו סרטונים להוספה." };
  if (entries.length > 50) return { ok: false, message: "ניתן להוסיף עד 50 סרטונים בפעם אחת." };
  const publish = formData.get("publish") === "on";
  const seen = new Set(series.lessons.map((lesson) => lesson.youtubeId));
  const prepared: { url: string; id: string; title: string; summary: string }[] = [];
  const errors: string[] = [];
  entries.forEach((entry, index) => {
    const line = index + 1;
    const url = typeof entry.url === "string" ? entry.url.trim() : "";
    const title = typeof entry.title === "string" ? entry.title.trim().slice(0, 180) : "";
    const summary = typeof entry.summary === "string" ? entry.summary.trim().slice(0, 1000) : "";
    const video = parseYoutubeUrl(url);
    if (!video.ok) {
      errors.push(`שורה ${line}: ${video.message}`);
      return;
    }
    if (seen.has(video.id)) {
      errors.push(`שורה ${line}: הסרטון כבר מופיע בסדרה או ברשימה.`);
      return;
    }
    if (title.length < 2) {
      errors.push(`שורה ${line}: יש להזין שם לשיעור.`);
      return;
    }
    seen.add(video.id);
    prepared.push({ url, id: video.id, title, summary });
  });
  if (errors.length > 0) return { ok: false, message: errors.slice(0, 6).join(" ") };
  const start = series.lessons.reduce((max, lesson) => Math.max(max, lesson.sortOrder), -1) + 1;
  const usedSlugs = new Set(series.lessons.map((lesson) => lesson.slug));
  const rows = prepared.map((item, index) => ({
    seriesId,
    slug: takeSlug(item.title, usedSlugs),
    title: item.title,
    summary: item.summary,
    youtubeUrl: item.url,
    youtubeId: item.id,
    sortOrder: start + index,
    status: publish ? "PUBLISHED" as const : "DRAFT" as const,
    publishedAt: publish ? new Date() : null,
  }));
  await db.$transaction(rows.map((data) => db.lesson.create({ data })));
  refreshLessons(series.slug);
  return { ok: true, message: publish ? `${prepared.length} שיעורים פורסמו.` : `${prepared.length} שיעורים נשמרו כטיוטה.` };
}

export async function moveLesson(formData: FormData) {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const direction = formData.get("direction") === "down" ? 1 : -1;
  const lesson = await db.lesson.findUnique({ where: { id } });
  if (!lesson) return;
  const siblings = await db.lesson.findMany({ where: { seriesId: lesson.seriesId }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  const index = siblings.findIndex((item) => item.id === id);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= siblings.length) return;
  const next = siblings.slice();
  const [item] = next.splice(index, 1);
  next.splice(nextIndex, 0, item);
  await db.$transaction(next.map((entry, order) => db.lesson.update({ where: { id: entry.id }, data: { sortOrder: order } })));
  const series = await db.lessonSeries.findUnique({ where: { id: lesson.seriesId } });
  refreshLessons(series?.slug);
}

export async function reorderLessons(seriesId: string, ids: string[]): Promise<FormState> {
  await requireAdmin();
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string" || id.length > 40)) {
    return { ok: false, message: "סדר השיעורים אינו תקין." };
  }
  const lessons = await db.lesson.findMany({ where: { seriesId } });
  if (lessons.length !== ids.length || lessons.some((lesson) => !ids.includes(lesson.id))) {
    return { ok: false, message: "סדר השיעורים אינו תואם את הסדרה." };
  }
  await db.$transaction(ids.map((id, index) => db.lesson.update({ where: { id }, data: { sortOrder: index } })));
  const series = await db.lessonSeries.findUnique({ where: { id: seriesId } });
  refreshLessons(series?.slug);
  return { ok: true, message: "סדר השיעורים נשמר." };
}

export async function deleteLesson(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (formData.get("confirm") !== "on") return { ok: false, message: "יש לאשר את המחיקה במפורש." };
  const id = readText(formData, "id", 40);
  const lesson = await db.lesson.findUnique({ where: { id }, include: { series: true } });
  if (!lesson) return { ok: false, message: "השיעור לא נמצא." };
  await db.lesson.delete({ where: { id } });
  refreshLessons(lesson.series.slug);
  return { ok: true, message: "השיעור הוסר מהסדרה." };
}

export async function setLessonStatus(formData: FormData) {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const lesson = await db.lesson.findUnique({ where: { id }, include: { series: true } });
  if (!lesson) return;
  const publish = formData.get("status") === "PUBLISHED";
  await db.lesson.update({
    where: { id },
    data: {
      status: publish ? "PUBLISHED" : "DRAFT",
      publishedAt: publish ? lesson.publishedAt ?? new Date() : lesson.publishedAt,
    },
  });
  refreshLessons(lesson.series.slug);
}

export async function saveLessonCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const name = readText(formData, "name", 80);
  if (name.length < 2) return { ok: false, message: "יש להזין שם לקטגוריה." };
  const description = readText(formData, "description", 300);
  const sortOrder = Number(readText(formData, "sortOrder", 8) || "0");
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
    return { ok: false, message: "סדר הקטגוריה צריך להיות מספר בין 0 ל־9999." };
  }
  if (id) {
    const existing = await db.category.findUnique({ where: { id } });
    if (!existing || existing.kind !== "lesson") return { ok: false, message: "הקטגוריה לא נמצאה." };
    await db.category.update({ where: { id }, data: { name, description, sortOrder } });
    refreshLessons();
    return { ok: true, message: "הקטגוריה עודכנה." };
  }
  const slug = `lesson-${slugify(name) || "category"}`;
  const taken = await db.category.findUnique({ where: { slug } });
  await db.category.create({
    data: { name, description, sortOrder, kind: "lesson", slug: taken ? `${slug}-${Date.now().toString(36)}` : slug },
  });
  refreshLessons();
  return { ok: true, message: "הקטגוריה נוספה." };
}

export async function deleteLessonCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (formData.get("confirm") !== "on") return { ok: false, message: "יש לאשר את המחיקה במפורש." };
  const id = readText(formData, "id", 40);
  const category = await db.category.findUnique({ where: { id }, include: { series: true } });
  if (!category || category.kind !== "lesson") return { ok: false, message: "הקטגוריה לא נמצאה." };
  if (category.series.length > 0) return { ok: false, message: "אי אפשר למחוק קטגוריה שמשויכות אליה סדרות." };
  await db.category.delete({ where: { id } });
  refreshLessons();
  return { ok: true, message: "הקטגוריה נמחקה." };
}

export async function saveLessonPageSettings(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const lessonsTitle = readText(formData, "lessonsTitle", 180);
  if (lessonsTitle.length < 2) return { ok: false, message: "יש להזין כותרת לעמוד." };
  await db.siteSettings.update({
    where: { id: 1 },
    data: {
      lessonsTitle,
      lessonsSubtitle: readText(formData, "lessonsSubtitle", 240),
      lessonsIntro: readText(formData, "lessonsIntro", 2000),
      lessonsFeaturedTitle: readText(formData, "lessonsFeaturedTitle", 180),
      lessonsRecentTitle: readText(formData, "lessonsRecentTitle", 180),
      lessonsSeoTitle: readText(formData, "lessonsSeoTitle", 180),
      lessonsSeoDescription: readText(formData, "lessonsSeoDescription", 300),
      homeLessonsTitle: readText(formData, "homeLessonsTitle", 180) || "שיעורים נבחרים",
      homeLessonsIntro: readText(formData, "homeLessonsIntro", 1000),
      lessonsVisible: formData.get("lessonsVisible") === "on",
      showLessonsHome: formData.get("showLessonsHome") === "on",
    },
  });
  const series = await db.lessonSeries.findMany({ select: { id: true } });
  const categories = await db.category.findMany({ where: { kind: "lesson" }, select: { id: true } });
  const writes = [
    ...series.map((item) => {
      const sortOrder = Number(readText(formData, `order_${item.id}`, 8) || "0");
      return db.lessonSeries.update({
        where: { id: item.id },
        data: {
          featured: formData.get(`featured_${item.id}`) === "on",
          sortOrder: Number.isInteger(sortOrder) && sortOrder >= 0 && sortOrder <= 9999 ? sortOrder : 0,
        },
      });
    }),
    ...categories.map((item) => {
      const sortOrder = Number(readText(formData, `category_${item.id}`, 8) || "0");
      return db.category.update({
        where: { id: item.id },
        data: { sortOrder: Number.isInteger(sortOrder) && sortOrder >= 0 && sortOrder <= 9999 ? sortOrder : 0 },
      });
    }),
  ];
  if (writes.length > 0) await db.$transaction(writes);
  refreshLessons();
  return { ok: true, message: "הגדרות עמוד השיעורים נשמרו." };
}

export async function lookupYoutubeTitle(url: string): Promise<{ ok: true; title: string } | { ok: false; message: string }> {
  await requireAdmin();
  const parsed = parseYoutubeUrl(url);
  if (!parsed.ok) return parsed;
  if (!isYoutubeId(parsed.id)) return { ok: false, message: "הקישור אינו נתמך." };
  const endpoint = new URL("https://www.youtube.com/oembed");
  endpoint.searchParams.set("format", "json");
  endpoint.searchParams.set("url", `https://www.youtube.com/watch?v=${parsed.id}`);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(endpoint, {
      redirect: "manual",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (response.status !== 200) return { ok: false, message: "לא התקבלו פרטים מהסרטון. אפשר למלא את השם ידנית." };
    const data = (await response.json()) as { title?: unknown };
    if (typeof data.title !== "string" || data.title.trim().length < 2) {
      return { ok: false, message: "לא התקבל שם. מלאו אותו ידנית." };
    }
    return { ok: true, title: data.title.trim().slice(0, 180) };
  } catch {
    return { ok: false, message: "לא התקבלו פרטים מהסרטון. אפשר למלא את השם ידנית." };
  } finally {
    clearTimeout(timer);
  }
}
