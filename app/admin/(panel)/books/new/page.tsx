import { BookForm } from "@/components/admin/book-form";
import { BooksNav } from "@/components/admin/books-nav";

export default function NewBookPage() {
  return (
    <main>
      <BooksNav />
      <h1 className="font-serif text-4xl text-navy">ספר חדש</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">ממלאים שם, תיאור, ואם רוצים גם מחיר, טלפון ותמונת כריכה. פרסום מציג את הספר מיד באתר.</p>
      <div className="mt-8">
        <BookForm book={null} />
      </div>
    </main>
  );
}
