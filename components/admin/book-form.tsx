"use client";

import { useActionState } from "react";
import { saveBook } from "@/app/actions/books";
import { ImagePicker } from "@/components/admin/image-picker";
import { idleForm } from "@/lib/forms";

export function BookForm({ book }: { book: { id: string; title: string; summary: string; price: string; phone: string; status: "DRAFT" | "PUBLISHED"; coverUrl: string } | null }) {
  const [state, action, pending] = useActionState(saveBook, idleForm);
  return (
    <form action={action} encType="multipart/form-data" className="max-w-2xl space-y-5">
      {book ? <input type="hidden" name="id" value={book.id} /> : null}
      {state.message && !state.ok ? <p role="alert" className="border border-danger/30 bg-white px-4 py-3 text-sm text-danger">{state.message}</p> : null}
      <label className="block">
        <span className="text-sm text-navy">שם הספר</span>
        <input name="title" required minLength={2} defaultValue={book?.title ?? ""} className="mt-2 h-11 w-full border border-line bg-white px-3" />
      </label>
      <label className="block">
        <span className="text-sm text-navy">תיאור הספר</span>
        <textarea name="summary" rows={5} defaultValue={book?.summary ?? ""} className="mt-2 w-full border border-line bg-white px-3 py-2 leading-7" />
      </label>
      <label className="block">
        <span className="text-sm text-navy">מחיר, אם יש</span>
        <input name="price" defaultValue={book?.price ?? ""} placeholder="לדוגמה 89" className="mt-2 h-11 w-full border border-line bg-white px-3" />
      </label>
      <label className="block">
        <span className="text-sm text-navy">טלפון להזמנת הספר</span>
        <input name="phone" defaultValue={book?.phone ?? ""} placeholder="אם ריק, יוצג המספר הכללי" dir="ltr" className="mt-2 h-11 w-full border border-line bg-white px-3 text-end" />
      </label>
      {book?.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={book.coverUrl} alt="" className="h-28 w-20 rounded-lg object-cover" />
      ) : null}
      <ImagePicker name="cover" label="תמונת כריכה" />
      <div className="flex flex-wrap gap-3">
        <button name="intent" value="draft" disabled={pending} className="h-11 border border-navy px-4 text-navy disabled:opacity-70">שמירת טיוטה</button>
        <button name="intent" value="publish" disabled={pending} className="h-11 bg-navy px-4 text-ivory disabled:opacity-70">שמירה ופרסום</button>
      </div>
      {book ? <p className="text-sm text-muted">המצב הנוכחי: {book.status === "PUBLISHED" ? "הספר מוצג באתר" : "הספר מוסתר"}.</p> : null}
    </form>
  );
}
