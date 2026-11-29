import { notFound } from "next/navigation";
import { BookForm } from "@/components/admin/book-form";
import { BooksNav } from "@/components/admin/books-nav";
import { db } from "@/lib/db";

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const book = await db.book.findUnique({ where: { id } });
  if (!book) notFound();
  return (
    <main>
      <BooksNav />
      <h1 className="font-serif text-4xl text-navy">עריכת ספר</h1>
      <div className="mt-8">
        <BookForm book={{ ...book, coverUrl: book.coverMediaId ? `/media/${book.coverMediaId}` : "" }} />
      </div>
    </main>
  );
}
