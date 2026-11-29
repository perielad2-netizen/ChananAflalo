import Link from "next/link";
import { moveBook, setBookStatus } from "@/app/actions/books";
import { BooksNav } from "@/components/admin/books-nav";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { db } from "@/lib/db";

export default async function BooksAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const query = await searchParams;
  const books = await db.book.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });
  return (
    <main>
      <BooksNav />
      <Link href="/admin/books/new" className="inline-flex h-12 items-center gap-2 bg-navy px-5 text-ivory shadow-sm">
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        ספר חדש
      </Link>
      <h1 className="mt-4 font-serif text-4xl text-navy">ספרי הרב</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">ספר בטיוטה אינו מופיע באתר. אין עגלת קניות ואין תשלום באתר. ההזמנה היא בטלפון.</p>
      {query.saved === "1" ? <p role="status" className="mt-4 border border-teal/30 bg-teal-soft px-4 py-3 text-sm">הספר נשמר.</p> : null}
      {books.length === 0 ? <p className="mt-8 border border-line bg-white px-5 py-6 leading-8">עדיין אין ספרים.</p> : null}
      <ul className="mt-6 space-y-4">
        {books.map((book, index) => (
          <li key={book.id} className="rounded-2xl border border-line bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs text-muted">{book.status === "PUBLISHED" ? "מוצג" : "מוסתר"}{book.price ? ` · ${book.price}` : ""}</p>
                <h2 className="mt-1 font-serif text-2xl text-navy">{book.title}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <form action={moveBook}>
                  <input type="hidden" name="id" value={book.id} />
                  <input type="hidden" name="direction" value="up" />
                  <button className="h-10 border border-line px-3 text-sm" disabled={index === 0} aria-label={`העלאת ${book.title}`}>העלאה</button>
                </form>
                <form action={moveBook}>
                  <input type="hidden" name="id" value={book.id} />
                  <input type="hidden" name="direction" value="down" />
                  <button className="h-10 border border-line px-3 text-sm" disabled={index === books.length - 1} aria-label={`הורדת ${book.title}`}>הורדה</button>
                </form>
                <form action={setBookStatus}>
                  <input type="hidden" name="id" value={book.id} />
                  <input type="hidden" name="status" value={book.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                  <button className="h-10 border border-navy px-3 text-sm">{book.status === "PUBLISHED" ? "הסתרה" : "פרסום"}</button>
                </form>
                <Link className="inline-flex h-10 items-center border border-line px-3 text-sm" href={`/admin/books/${book.id}`}>עריכה</Link>
                <ConfirmDelete id={book.id} title={book.title} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
