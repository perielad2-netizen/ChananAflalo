"use client";

import { useRef, useState } from "react";
import { lookupYoutubeTitle } from "@/app/actions/lessons";
import { YoutubeImage } from "@/components/site/youtube-image";
import { parseYoutubeUrl } from "@/lib/youtube";

type DraftVideo = {
  key: string;
  url: string;
  id: string;
  title: string;
  summary: string;
};

export function SeriesVideos({ onEdit, onBusy }: { onEdit: () => void; onBusy: (busy: boolean) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [paste, setPaste] = useState("");
  const [notice, setNotice] = useState("");
  const [items, setItems] = useState<DraftVideo[]>([]);

  function update(next: DraftVideo[]) {
    setItems(next);
    onEdit();
  }

  async function addLinks() {
    const lines = paste.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    if (lines.length === 0) {
      setNotice("הדביקו לפחות קישור אחד.");
      return;
    }
    if (items.length + lines.length > 50) {
      setNotice("ניתן להוסיף עד 50 סרטונים בפעם אחת.");
      return;
    }
    const seen = new Set(items.map((item) => item.id));
    const accepted: DraftVideo[] = [];
    const errors: string[] = [];
    lines.forEach((url, index) => {
      const parsed = parseYoutubeUrl(url);
      if (!parsed.ok) {
        errors.push(`שורה ${index + 1} אינה קישור YouTube תקין.`);
        return;
      }
      if (seen.has(parsed.id)) {
        errors.push(`שורה ${index + 1}: הסרטון כבר מופיע ברשימה.`);
        return;
      }
      seen.add(parsed.id);
      accepted.push({ key: parsed.id, url, id: parsed.id, title: "", summary: "" });
    });
    if (accepted.length === 0) {
      setNotice(errors.slice(0, 4).join(" ") || "לא נוספו סרטונים.");
      return;
    }
    update([...items, ...accepted]);
    setPaste("");
    setNotice(errors.length > 0 ? errors.slice(0, 3).join(" ") : "");
    dialogRef.current?.close();
    onBusy(true);
    try {
      await Promise.all(accepted.map(async (video) => {
        const result = await lookupYoutubeTitle(video.url);
        if (!result.ok) return;
        setItems((current) => current.map((item) => (item.id === video.id && !item.title.trim() ? { ...item, title: result.title } : item)));
      }));
    } finally {
      onBusy(false);
      onEdit();
    }
  }

  function move(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    const next = items.slice();
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(nextIndex, 0, item);
    update(next);
  }

  const entries = items.map((item) => ({ url: item.url, title: item.title, summary: item.summary }));

  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <h2 className="font-serif text-2xl text-navy">סרטוני הסדרה</h2>
      <button type="button" className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 bg-navy px-5 text-ivory shadow-sm sm:w-auto sm:justify-start" onClick={() => dialogRef.current?.showModal()}>
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        הוספת סרטונים
      </button>
      <p className="mt-3 text-sm leading-7 text-muted">אפשר להוסיף כמה סרטונים לפני השמירה. השם נמשך מהסרטון כשהוא זמין, ואפשר לערוך אותו.</p>
      {notice ? <p role="alert" className="mt-3 text-sm text-danger">{notice}</p> : null}
      <input type="hidden" name="entries" value={JSON.stringify(entries)} />
      {items.length === 0 ? <p className="mt-4 text-sm leading-7 text-muted">עדיין לא נוספו סרטונים. אפשר גם לשמור את הסדרה ולהוסיף אותם אחר כך.</p> : null}
      <ol className="mt-4 space-y-4">
        {items.map((item, index) => (
          <li key={item.key} className="rounded-2xl border border-line bg-paper p-4">
            <div className="flex flex-wrap items-start gap-4">
              <div className="aspect-video w-full overflow-hidden rounded-xl sm:w-40">
                <YoutubeImage id={item.id} compact quality="compact" />
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <label className="block">
                  <span className="text-sm text-navy">שם השיעור</span>
                  <input value={item.title} onChange={(event) => update(items.map((video) => video.key === item.key ? { ...video, title: event.target.value } : video))} className="mt-2 h-11 w-full border border-line bg-white px-3" />
                </label>
                <label className="block">
                  <span className="text-sm text-navy">תיאור השיעור</span>
                  <textarea value={item.summary} rows={2} onChange={(event) => update(items.map((video) => video.key === item.key ? { ...video, summary: event.target.value } : video))} className="mt-2 w-full border border-line bg-white px-3 py-2 leading-7" />
                </label>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="h-10 border border-line px-3 text-sm" disabled={index === 0} aria-label={`העלאת ${item.title || "סרטון"}`} onClick={() => move(index, -1)}>העלאה</button>
              <button type="button" className="h-10 border border-line px-3 text-sm" disabled={index === items.length - 1} aria-label={`הורדת ${item.title || "סרטון"}`} onClick={() => move(index, 1)}>הורדה</button>
              <button type="button" className="h-10 border border-line px-3 text-sm" onClick={() => update(items.filter((video) => video.key !== item.key))}>הסרה</button>
            </div>
          </li>
        ))}
      </ol>
      <dialog ref={dialogRef} className="w-[min(42rem,calc(100%-2rem))] rounded-2xl border border-line bg-ivory p-0 text-ink backdrop:bg-navy/40">
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-serif text-2xl text-navy">הוספת סרטונים</h3>
            <button type="button" className="text-sm underline" onClick={() => dialogRef.current?.close()}>סגירה</button>
          </div>
          <p className="mt-3 leading-7">הדביקו קישור YouTube בכל שורה.</p>
          <label className="mt-4 block">
            <span className="sr-only">קישורי סרטונים חדשים</span>
            <textarea value={paste} onChange={(event) => setPaste(event.target.value)} rows={6} className="w-full border border-line bg-white px-3 py-2 leading-7" dir="ltr" />
          </label>
          <button type="button" className="mt-4 h-11 bg-navy px-4 text-ivory" onClick={() => void addLinks()}>הוספה לרשימה</button>
        </div>
      </dialog>
    </section>
  );
}
