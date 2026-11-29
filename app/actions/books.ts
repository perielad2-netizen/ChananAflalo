"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { telHref } from "@/lib/books";
import { db } from "@/lib/db";
import { readText, type FormState } from "@/lib/forms";
import { saveImage } from "@/lib/media";

function refreshBooks() {
  revalidatePath("/", "layout");
  revalidatePath("/ספרי-הרב");
}

function fileOf(formData: FormData, key: string) {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

function phoneOrError(value: string) {
  if (!value) return { ok: true as const, phone: "" };
  if (!telHref(value)) return { ok: false as const, message: "מספר הטלפון אינו תקין." };
  return { ok: true as const, phone: value };
}

export async function saveBook(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const title = readText(formData, "title", 180);
  const summary = readText(formData, "summary", 1000);
  const price = readText(formData, "price", 40);
  const phone = readText(formData, "phone", 40);
  if (title.length < 2) return { ok: false, message: "יש להזין שם לספר." };
  const dial = phoneOrError(phone);
  if (!dial.ok) return dial;
  const existing = id ? await db.book.findUnique({ where: { id } }) : null;
  if (id && !existing) return { ok: false, message: "הספר לא נמצא." };
  const cover = fileOf(formData, "cover");
  let coverMediaId = existing?.coverMediaId ?? null;
  if (cover) {
    const saved = await saveImage(cover, title);
    if (!saved.ok) return saved;
    coverMediaId = saved.media.id;
  }
  const publish = formData.get("intent") === "publish";
  const data = {
    title,
    summary,
    price,
    phone: dial.phone,
    coverMediaId,
    status: publish ? "PUBLISHED" as const : "DRAFT" as const,
    publishedAt: publish ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null,
  };
  if (!existing) {
    const last = await db.book.aggregate({ _max: { sortOrder: true } });
    await db.book.create({ data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 } });
  } else {
    await db.book.update({ where: { id: existing.id }, data });
  }
  refreshBooks();
  redirect("/admin/books?saved=1");
}

export async function saveBookSettings(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const homeBooksTitle = readText(formData, "homeBooksTitle", 180);
  const booksTitle = readText(formData, "booksTitle", 180);
  if (homeBooksTitle.length < 2 || booksTitle.length < 2) return { ok: false, message: "יש להזין כותרת." };
  const dial = phoneOrError(readText(formData, "booksOrderPhone", 40));
  if (!dial.ok) return dial;
  const image = fileOf(formData, "banner");
  const current = await db.siteSettings.findUnique({ where: { id: 1 }, select: { homeBooksMediaId: true } });
  let homeBooksMediaId = current?.homeBooksMediaId ?? null;
  if (formData.get("clearBanner") === "on") homeBooksMediaId = null;
  if (image) {
    const saved = await saveImage(image, homeBooksTitle);
    if (!saved.ok) return saved;
    homeBooksMediaId = saved.media.id;
  }
  await db.siteSettings.update({
    where: { id: 1 },
    data: {
      homeBooksTitle,
      homeBooksIntro: readText(formData, "homeBooksIntro", 500),
      homeBooksMediaId,
      booksTitle,
      booksIntro: readText(formData, "booksIntro", 1000),
      booksSeoTitle: readText(formData, "booksSeoTitle", 180),
      booksSeoDescription: readText(formData, "booksSeoDescription", 300),
      booksOrderPhone: dial.phone,
      booksVisible: formData.get("booksVisible") === "on",
      showBooksHome: formData.get("showBooksHome") === "on",
    },
  });
  refreshBooks();
  return { ok: true, message: "הגדרות הספרים נשמרו." };
}

export async function moveBook(formData: FormData) {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const direction = formData.get("direction") === "up" ? -1 : 1;
  const books = await db.book.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });
  const index = books.findIndex((book) => book.id === id);
  const next = index + direction;
  if (index < 0 || next < 0 || next >= books.length) return;
  const reordered = books.slice();
  const [item] = reordered.splice(index, 1);
  if (!item) return;
  reordered.splice(next, 0, item);
  await db.$transaction(reordered.map((book, order) => db.book.update({ where: { id: book.id }, data: { sortOrder: order } })));
  refreshBooks();
}

export async function setBookStatus(formData: FormData) {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  const status = formData.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  const book = await db.book.findUnique({ where: { id } });
  if (!book) return;
  await db.book.update({
    where: { id },
    data: { status, publishedAt: status === "PUBLISHED" ? book.publishedAt ?? new Date() : book.publishedAt },
  });
  refreshBooks();
}

export async function deleteBook(formData: FormData) {
  await requireAdmin();
  const id = readText(formData, "id", 40);
  await db.book.delete({ where: { id } }).catch(() => undefined);
  refreshBooks();
}
