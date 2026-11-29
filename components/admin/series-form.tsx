"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { saveSeries } from "@/app/actions/lessons";
import { ImagePicker } from "@/components/admin/image-picker";
import { CoverImage } from "@/components/site/cover-image";
import { idleForm } from "@/lib/forms";

type CategoryOption = { id: string; name: string };

export type SeriesDraft = {
  id: string;
  title: string;
  summary: string;
  body: string;
  categoryId: string;
  speaker: string;
  sortOrder: number;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  slug: string;
  coverUrl: string;
  status: "DRAFT" | "PUBLISHED";
};

function insertMarkup(id: string, before: string, after: string) {
  const field = document.getElementById(id);
  if (!(field instanceof HTMLTextAreaElement)) return;
  const start = field.selectionStart;
  const end = field.selectionEnd;
  const selected = field.value.slice(start, end) || "טקסט";
  field.setRangeText(`${before}${selected}${after}`, start, end, "end");
  field.focus();
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

export function SeriesForm({ series, categories }: { series: SeriesDraft | null; categories: CategoryOption[] }) {
  const [state, action, pending] = useActionState(saveSeries, idleForm);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const fields = (
    <>
      <label className="block">
        <span className="text-sm text-navy">שם סדרת השיעורים</span>
        <input name="title" required minLength={2} maxLength={180} defaultValue={series?.title ?? ""} className="mt-2 h-11 w-full border border-line bg-white px-3" />
      </label>
      <label className="block">
        <span className="text-sm text-navy">תיאור קצר</span>
        <textarea name="summary" rows={3} maxLength={500} defaultValue={series?.summary ?? ""} className="mt-2 w-full border border-line bg-white px-3 py-2 leading-7" />
      </label>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="series-body" className="text-sm text-navy">תיאור מלא</label>
          <div className="flex gap-2">
            <button type="button" className="h-9 border border-line px-3 text-sm" onClick={() => insertMarkup("series-body", "## ", "")}>כותרת</button>
            <button type="button" className="h-9 border border-line px-3 text-sm" onClick={() => insertMarkup("series-body", "**", "**")}>הדגשה</button>
            <button type="button" className="h-9 border border-line px-3 text-sm" onClick={() => insertMarkup("series-body", "\n- ", "")}>רשימה</button>
          </div>
        </div>
        <textarea id="series-body" name="body" rows={8} maxLength={20000} defaultValue={series?.body ?? ""} className="mt-2 w-full border border-line bg-white px-3 py-2 leading-7" />
        <p className="mt-2 text-sm text-muted">אפשר להשתמש בכותרות, בהדגשה וברשימות. התוכן עובר סינון לפני הפרסום.</p>
      </div>
      <label className="block">
        <span className="text-sm text-navy">קטגוריה</span>
        <select name="categoryId" defaultValue={series?.categoryId ?? ""} className="mt-2 h-11 w-full border border-line bg-white px-3">
          <option value="">ללא קטגוריה</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
      </label>
      <div>
        <ImagePicker name="cover" label="תמונת שער" />
        {series?.coverUrl ? (
          <div className="mt-3 aspect-video w-full max-w-sm overflow-hidden rounded-2xl"><CoverImage src={series.coverUrl} /></div>
        ) : null}
      </div>
      <label className="block">
        <span className="text-sm text-navy">שם מוסר השיעור</span>
        <input name="speaker" maxLength={120} defaultValue={series?.speaker ?? ""} className="mt-2 h-11 w-full border border-line bg-white px-3" />
      </label>
      <label className="block max-w-xs">
        <span className="text-sm text-navy">סדר תצוגה</span>
        <input name="sortOrder" type="number" min={0} max={9999} defaultValue={series?.sortOrder ?? 0} className="mt-2 h-11 w-full border border-line bg-white px-3" />
      </label>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="featured" defaultChecked={series?.featured ?? false} />
        <span>הצגה בעמוד הבית</span>
      </label>
      <fieldset className="space-y-4 rounded-2xl border border-line p-4">
        <legend className="px-2 text-sm text-navy">הגדרות SEO</legend>
        <label className="block">
          <span className="text-sm text-navy">כותרת למנועי חיפוש</span>
          <input name="seoTitle" maxLength={180} defaultValue={series?.seoTitle ?? ""} className="mt-2 h-11 w-full border border-line bg-white px-3" />
        </label>
        <label className="block">
          <span className="text-sm text-navy">תיאור למנועי חיפוש</span>
          <textarea name="seoDescription" rows={3} maxLength={300} defaultValue={series?.seoDescription ?? ""} className="mt-2 w-full border border-line bg-white px-3 py-2 leading-7" />
        </label>
      </fieldset>
    </>
  );

  return (
    <form action={action} encType="multipart/form-data" className="space-y-5" onInput={() => setDirty(true)}>
      {series ? <input type="hidden" name="id" value={series.id} /> : null}
      {state.message ? (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? "border border-teal/30 bg-teal-soft px-4 py-3 text-sm" : "border border-danger/30 bg-white px-4 py-3 text-sm text-danger"}>
          {state.message}
        </p>
      ) : null}
      {series ? (
        <details className="border border-line bg-white p-4">
          <summary className="cursor-pointer text-navy">הגדרות הסדרה</summary>
          <div className="mt-5 space-y-5">{fields}</div>
        </details>
      ) : (
        fields
      )}
      <div className="flex flex-wrap gap-3">
        <button name="intent" value="draft" disabled={pending} className="h-11 border border-navy px-4 text-navy disabled:opacity-70">{pending ? "שומר…" : "שמירת טיוטה"}</button>
        <button name="intent" value="publish" disabled={pending} className="h-11 bg-navy px-4 text-ivory disabled:opacity-70">{pending ? "שומר…" : "שמירה ופרסום"}</button>
        {series ? (
          <Link className="inline-flex h-11 items-center border border-line px-4" href={`/שיעורי-תורה/${series.slug}?preview=1`} target="_blank">תצוגה מקדימה</Link>
        ) : null}
        <Link
          className="inline-flex h-11 items-center px-4 text-muted"
          href="/admin/lessons"
          onClick={(event) => {
            if (dirty && !window.confirm("יש שינויים שלא נשמרו. לצאת בלי לשמור?")) event.preventDefault();
          }}
        >
          ביטול
        </Link>
      </div>
      {series ? <p className="text-sm text-muted">המצב הנוכחי: {series.status === "PUBLISHED" ? "הסדרה מפורסמת" : "הסדרה בטיוטה"}. פרסום הסדרה אינו מפרסם שיעורים שנשמרו כטיוטה.</p> : <p className="text-sm text-muted">אחרי השמירה הראשונה אפשר להוסיף שיעורים וסרטונים.</p>}
    </form>
  );
}
