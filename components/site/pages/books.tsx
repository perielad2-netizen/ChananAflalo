import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookArt } from "@/components/site/book-art";
import { displayPrice, orderPhone, telHref } from "@/lib/books";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function booksMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  if (!settings.nav.books || !settings.booksVisible) return { title: "העמוד אינו זמין", robots: { index: false, follow: false } };
  return {
    title: settings.booksSeoTitle || settings.booksTitle,
    description: settings.booksSeoDescription || settings.booksIntro || settings.booksTitle,
    alternates: { canonical: "/ספרי-הרב" },
  };
}

export default async function BooksPage() {
  const settings = await getSettings();
  if (!settings.nav.books || !settings.booksVisible) notFound();
  const books = await db.book.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
  const media = await db.media.findMany({
    where: { id: { in: books.flatMap((book) => (book.coverMediaId ? [book.coverMediaId] : [])) } },
    select: { id: true },
  });
  const covers = new Set(media.map((item) => item.id));

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <nav className="text-sm text-muted" aria-label="מיקום">
        <Link href="/">דף הבית</Link>
        <span> / </span>
        <span>{settings.booksTitle}</span>
      </nav>
      <h1 className="mt-4 font-serif text-4xl text-navy sm:text-5xl">{settings.booksTitle}</h1>
      {settings.booksIntro ? <p className="mt-4 max-w-2xl text-lg leading-8">{settings.booksIntro}</p> : null}
      {settings.phone.trim() || settings.booksOrderPhone.trim() ? (
        <p className="mt-8 text-lg text-navy">
          לרכישת ספרים צרו קשר בטלפון
          <a className="mt-2 block text-3xl font-semibold" href={`tel:${(settings.phone.trim() || settings.booksOrderPhone.trim())}`}>
            {settings.phone.trim() || settings.booksOrderPhone.trim()}
          </a>
        </p>
      ) : null}
      {books.length === 0 ? <p className="mt-12 border border-line bg-paper px-6 py-8 leading-8">הספרים יופיעו כאן לאחר פרסומם.</p> : null}
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {books.map((book) => {
          const phone = orderPhone(book.phone, settings.booksOrderPhone);
          const href = telHref(phone);
          const price = displayPrice(book.price);
          const cover = book.coverMediaId && covers.has(book.coverMediaId) ? `/media/${book.coverMediaId}` : "";
          return (
            <li key={book.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_18px_40px_-30px_rgba(20,38,61,0.55)] sm:flex-row">
              <div className="flex shrink-0 items-center justify-center bg-paper p-5 sm:w-44">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" className="h-52 w-36 rounded-lg object-cover shadow-md" />
                ) : (
                  <BookArt className="h-40 w-auto" />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-5">
                <h2 className="font-serif text-2xl text-navy">{book.title}</h2>
                {book.summary ? <p className="mt-3 leading-8">{book.summary}</p> : null}
                {price ? <p className="mt-4 font-serif text-xl text-gold-deep">{price}</p> : null}
                <div className="mt-auto pt-5">
                  {phone ? <p className="text-end text-sm text-muted" dir="ltr">{phone}</p> : null}
                  {href ? <a className="mt-3 inline-flex h-11 items-center bg-navy px-4 text-ivory" href={href}>להזמנת הספר</a> : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
