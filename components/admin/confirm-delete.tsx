"use client";

import { deleteBook } from "@/app/actions/books";

export function ConfirmDelete({ id, title }: { id: string; title: string }) {
  return (
    <form action={deleteBook} onSubmit={(event) => { if (!window.confirm(`למחוק את «${title}»?`)) event.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="h-10 border border-line px-3 text-sm">מחיקה</button>
    </form>
  );
}
