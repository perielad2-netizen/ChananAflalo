"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { changePassword, requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { readText, type FormState } from "@/lib/forms";
import { removeStoredFile, saveImage, savePdf } from "@/lib/media";
import { defaultNav, NAV_KEYS } from "@/lib/nav";
import { isSafeSlug, slugify } from "@/lib/security";
import { articleSchema, pageSchema, questionSchema, splitTags, splitTopics } from "@/lib/validation";

function refresh() {
  revalidatePath("/", "layout");
}

function fileOf(formData: FormData, key: string) {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

export async function saveHomepage(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  await db.siteSettings.update({
    where: { id: 1 },
    data: {
      siteName: readText(formData, "siteName", 120),
      subtitle: readText(formData, "subtitle", 120),
      tagline: readText(formData, "tagline", 220),
      heroTitle: readText(formData, "heroTitle", 180),
      heroBody: readText(formData, "heroBody", 8000),
      aboutTitle: readText(formData, "aboutTitle", 180),
      aboutExcerpt: readText(formData, "aboutExcerpt", 2000),
      inquiryTitle: readText(formData, "inquiryTitle", 180),
      inquiryIntro: readText(formData, "inquiryIntro", 2000),
      footerNote: readText(formData, "footerNote", 500),
      seoTitle: readText(formData, "seoTitle", 180),
      seoDescription: readText(formData, "seoDescription", 300),
    },
  });
  refresh();
  return { ok: true, message: "תוכן דף הבית נשמר." };
}

export async function saveSettings(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const nav = defaultNav();
  for (const key of NAV_KEYS) nav[key] = formData.get(`nav_${key}`) === "on";
  nav.contact = true;
  const topics = splitTopics(readText(formData, "inquiryTopics", 2000));
  const retention = Number(readText(formData, "retentionDays", 5));
  if (!Number.isInteger(retention) || retention < 7 || retention > 3650) {
    return { ok: false, message: "משך השמירה צריך להיות בין 7 ל־3650 ימים." };
  }
  await db.siteSettings.update({
    where: { id: 1 },
    data: {
      phone: readText(formData, "phone", 40),
      email: readText(formData, "email", 120),
      whatsapp: readText(formData, "whatsapp", 40),
      whatsappMessage: readText(formData, "whatsappMessage", 400),
      address: readText(formData, "address", 200),
      showPhone: formData.get("showPhone") === "on",
      showEmail: formData.get("showEmail") === "on",
      showWhatsapp: formData.get("showWhatsapp") === "on",
      allowIndexing: formData.get("allowIndexing") === "on",
      retentionDays: retention,
      nav,
      inquiryTopics: topics,
    },
  });
  refresh();
  return { ok: true, message: "ההגדרות נשמרו." };
}

export async function updatePassword(_previous: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const result = await changePassword(admin.id, String(formData.get("current") ?? ""), String(formData.get("next") ?? ""));
  if (!result.ok) return result;
  redirect("/admin/login?changed=1");
}

export async function savePage(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = pageSchema.safeParse({
    title: readText(formData, "title", 180),
    slug: readText(formData, "slug", 180),
    kicker: readText(formData, "kicker", 120),
    summary: readText(formData, "summary", 600),
    body: readText(formData, "body", 100_000),
    section: readText(formData, "section", 20),
    parentSlug: readText(formData, "parentSlug", 180),
    disclaimer: readText(formData, "disclaimer", 1000),
    seoTitle: readText(formData, "seoTitle", 180),
    seoDescription: readText(formData, "seoDescription", 300),
    topics: String(formData.get("topics") ?? ""),
    sortOrder: readText(formData, "sortOrder", 4) || "0",
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "הנתונים אינם תקינים." };
  if (parsed.data.parentSlug && !isSafeSlug(parsed.data.parentSlug, true)) return { ok: false, message: "מזהה עמוד האב אינו תקין." };
  const id = readText(formData, "id", 40);
  const taken = await db.page.findUnique({ where: { slug: parsed.data.slug } });
  if (taken && taken.id !== id) return { ok: false, message: "מזהה הכתובת כבר בשימוש." };
  const data = {
    ...parsed.data,
    topics: splitTopics(parsed.data.topics),
    published: formData.get("published") === "on",
    reviewPending: formData.get("reviewPending") === "on",
  };
  if (id) await db.page.update({ where: { id }, data });
  else await db.page.create({ data });
  refresh();
  return { ok: true, message: "העמוד נשמר." };
}

export async function saveArticle(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = articleSchema.safeParse({
    title: readText(formData, "title", 180),
    slug: readText(formData, "slug", 180) || slugify(readText(formData, "title", 180)),
    excerpt: readText(formData, "excerpt", 400),
    body: readText(formData, "body", 100_000),
    status: readText(formData, "status", 20),
    videoUrl: readText(formData, "videoUrl", 300),
    seoTitle: readText(formData, "seoTitle", 180),
    seoDescription: readText(formData, "seoDescription", 300),
    tags: readText(formData, "tags", 300),
    categoryId: readText(formData, "categoryId", 40),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "הנתונים אינם תקינים." };
  const id = readText(formData, "id", 40);
  const taken = await db.article.findUnique({ where: { slug: parsed.data.slug } });
  if (taken && taken.id !== id) return { ok: false, message: "מזהה הכתובת כבר בשימוש." };
  const current = id ? await db.article.findUnique({ where: { id } }) : null;
  let coverMediaId = current?.coverMediaId ?? null;
  let documentPath = current?.documentPath ?? "";
  let documentName = current?.documentName ?? "";
  if (formData.get("removeCover") === "on") coverMediaId = null;
  if (formData.get("removeDocument") === "on" && documentPath) {
    await removeStoredFile(documentPath);
    documentPath = "";
    documentName = "";
  }
  const image = fileOf(formData, "cover");
  if (image) {
    const saved = await saveImage(image, readText(formData, "coverAlt", 180) || parsed.data.title);
    if (!saved.ok) return { ok: false, message: saved.message };
    coverMediaId = saved.media.id;
  }
  const pdf = fileOf(formData, "document");
  if (pdf) {
    const saved = await savePdf(pdf);
    if (!saved.ok) return { ok: false, message: saved.message };
    if (documentPath) await removeStoredFile(documentPath);
    documentPath = saved.storedName;
    documentName = saved.originalName;
  }
  const publishedAt = parsed.data.status === "PUBLISHED" ? current?.publishedAt ?? new Date() : current?.publishedAt ?? null;
  const data = {
    title: parsed.data.title,
    slug: parsed.data.slug,
    excerpt: parsed.data.excerpt,
    body: parsed.data.body,
    status: parsed.data.status,
    videoUrl: parsed.data.videoUrl,
    seoTitle: parsed.data.seoTitle || parsed.data.title,
    seoDescription: parsed.data.seoDescription || parsed.data.excerpt,
    tags: splitTags(parsed.data.tags),
    categoryId: parsed.data.categoryId || null,
    coverMediaId,
    documentPath,
    documentName,
    publishedAt,
  };
  if (id) await db.article.update({ where: { id }, data });
  else {
    const created = await db.article.create({ data });
    refresh();
    redirect(`/admin/articles/${created.id}`);
  }
  refresh();
  return { ok: true, message: "המאמר נשמר." };
}

export async function deleteArticle(formData: FormData) {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const article = await db.article.findUnique({ where: { id } });
  if (article?.documentPath) await removeStoredFile(article.documentPath);
  await db.article.delete({ where: { id } });
  refresh();
  redirect("/admin/articles");
}

export async function saveQuestion(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = questionSchema.safeParse({
    title: readText(formData, "title", 220),
    slug: readText(formData, "slug", 180) || slugify(readText(formData, "title", 220)),
    answer: readText(formData, "answer", 100_000),
    status: readText(formData, "status", 20),
    seoTitle: readText(formData, "seoTitle", 180),
    seoDescription: readText(formData, "seoDescription", 300),
    categoryId: readText(formData, "categoryId", 40),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message || "הנתונים אינם תקינים." };
  const id = readText(formData, "id", 40);
  const taken = await db.question.findUnique({ where: { slug: parsed.data.slug } });
  if (taken && taken.id !== id) return { ok: false, message: "מזהה הכתובת כבר בשימוש." };
  const current = id ? await db.question.findUnique({ where: { id } }) : null;
  const data = {
    ...parsed.data,
    categoryId: parsed.data.categoryId || null,
    seoTitle: parsed.data.seoTitle || parsed.data.title,
    seoDescription: parsed.data.seoDescription,
    publishedAt: parsed.data.status === "PUBLISHED" ? current?.publishedAt ?? new Date() : current?.publishedAt ?? null,
  };
  if (id) await db.question.update({ where: { id }, data });
  else {
    const created = await db.question.create({ data });
    refresh();
    redirect(`/admin/questions/${created.id}`);
  }
  refresh();
  return { ok: true, message: "השאלה נשמרה." };
}

export async function deleteQuestion(formData: FormData) {
  await requireAdmin();
  await db.question.delete({ where: { id: readText(formData, "id", 40) } });
  refresh();
  redirect("/admin/questions");
}

export async function saveCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const kind = readText(formData, "kind", 20);
  const name = readText(formData, "name", 80);
  if ((kind !== "article" && kind !== "question") || name.length < 2) return { ok: false, message: "יש להזין שם לקטגוריה." };
  const base = slugify(name) || "category";
  let slug = `${kind}-${base}`;
  const exists = await db.category.findUnique({ where: { slug } });
  if (exists) slug = `${slug}-${Date.now().toString(36)}`;
  await db.category.create({ data: { slug, name, kind, sortOrder: 50 } });
  refresh();
  return { ok: true, message: "הקטגוריה נוספה." };
}

export async function saveProfile(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const sections = await db.profileSection.findMany();
  for (const section of sections) {
    await db.profileSection.update({
      where: { id: section.id },
      data: {
        title: readText(formData, `title_${section.key}`, 120) || section.title,
        body: readText(formData, `body_${section.key}`, 20_000),
      },
    });
  }
  const portraitMediaId = readText(formData, "portraitMediaId", 40);
  const upload = fileOf(formData, "portrait");
  let nextPortrait = portraitMediaId || null;
  if (upload) {
    const saved = await saveImage(upload, readText(formData, "portraitAlt", 180) || "הרב חנן אפללו");
    if (!saved.ok) return saved;
    nextPortrait = saved.media.id;
  }
  await db.siteSettings.update({ where: { id: 1 }, data: { portraitMediaId: nextPortrait } });
  refresh();
  return { ok: true, message: "עמוד האודות נשמר." };
}

export async function uploadMedia(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const file = fileOf(formData, "file");
  if (!file) return { ok: false, message: "לא נבחר קובץ." };
  const saved = await saveImage(file, readText(formData, "alt", 180));
  if (!saved.ok) return saved;
  refresh();
  return { ok: true, message: "התמונה נשמרה." };
}

export async function updateMediaAlt(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  await db.media.update({ where: { id: readText(formData, "id", 40) }, data: { alt: readText(formData, "alt", 180) } });
  refresh();
  return { ok: true, message: "טקסט החלופה נשמר." };
}

export async function deleteMedia(formData: FormData) {
  await requireAdmin();
  const media = await db.media.findUnique({ where: { id: readText(formData, "id", 40) } });
  if (!media) redirect("/admin/media");
  await db.siteSettings.updateMany({ where: { portraitMediaId: media.id }, data: { portraitMediaId: null } });
  await db.siteSettings.updateMany({ where: { homeBooksMediaId: media.id }, data: { homeBooksMediaId: null } });
  await db.article.updateMany({ where: { coverMediaId: media.id }, data: { coverMediaId: null } });
  await db.book.updateMany({ where: { coverMediaId: media.id }, data: { coverMediaId: null } });
  await db.lessonSeries.updateMany({ where: { coverMediaId: media.id }, data: { coverMediaId: null } });
  await db.lesson.updateMany({ where: { thumbnailMediaId: media.id }, data: { thumbnailMediaId: null } });
  await removeStoredFile(media.storedName);
  await db.media.delete({ where: { id: media.id } });
  refresh();
  redirect("/admin/media");
}

export async function updateInquiry(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const status = readText(formData, "status", 20);
  if (status !== "NEW" && status !== "IN_PROGRESS" && status !== "CLOSED") return { ok: false, message: "סטטוס אינו תקין." };
  await db.inquiry.update({
    where: { id: readText(formData, "id", 40) },
    data: { status, internalNote: readText(formData, "internalNote", 4000) },
  });
  refresh();
  return { ok: true, message: "הפנייה עודכנה." };
}

export async function deleteInquiry(formData: FormData) {
  await requireAdmin();
  if (formData.get("confirm") !== "yes") redirect(`/admin/inquiries/${readText(formData, "id", 40)}`);
  await db.inquiry.delete({ where: { id: readText(formData, "id", 40) } });
  refresh();
  redirect("/admin/inquiries");
}
