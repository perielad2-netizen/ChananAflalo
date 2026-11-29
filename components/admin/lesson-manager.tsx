"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { addLessonsBulk, deleteLesson, lookupYoutubeTitle, moveLesson, reorderLessons, saveLesson, setLessonStatus } from "@/app/actions/lessons";
import { ImagePicker } from "@/components/admin/image-picker";
import { CoverImage } from "@/components/site/cover-image";
import { YoutubeImage } from "@/components/site/youtube-image";
import { idleForm, type FormState } from "@/lib/forms";
import { duplicateIds, isYoutubeId, parseYoutubeUrl } from "@/lib/youtube";

export type EditableLesson = {
  id: string;
  title: string;
  summary: string;
  notes: string;
  youtubeUrl: string;
  youtubeId: string;
  duration: string;
  recordedOn: string;
  status: "DRAFT" | "PUBLISHED";
  thumbnailUrl: string;
};

type BulkRow = { key: string; url: string; id: string; title: string; summary: string; error: string };

function VideoThumb({ id }: { id: string }) {
  if (!isYoutubeId(id)) return <div className="aspect-video w-36 overflow-hidden rounded-xl"><CoverImage src="" compact /></div>;
  return <div className="aspect-video w-36 overflow-hidden rounded-xl"><YoutubeImage id={id} compact quality="compact" /></div>;
}

function LessonCard({ lesson, seriesId, position, total }: { lesson: EditableLesson; seriesId: string; position: number; total: number }) {
  const [state, action, pending] = useActionState(saveLesson, idleForm);
  const [deleteState, deleteAction, deleting] = useActionState(deleteLesson, idleForm);
  const [dirty, setDirty] = useState(false);
  const [appliedSave, setAppliedSave] = useState("");
  if (state.ok && state.message && appliedSave !== state.message) {
    setAppliedSave(state.message);
    setDirty(false);
  }
  const message = state.message || deleteState.message;
  const ok = state.message ? state.ok : deleteState.ok;

  return (
    <article className="rounded-2xl border border-line bg-white p-4 shadow-sm" draggable={!dirty} onDragStart={(event) => event.dataTransfer.setData("text/plain", lesson.id)} data-lesson-id={lesson.id}>
      <div className="flex flex-wrap items-start gap-4">
        <button type="button" className="mt-2 cursor-grab rounded-lg px-2 text-lg text-muted" aria-label={`גרירת ${lesson.title}`} title="גרירה לשינוי סדר">☰</button>
        {lesson.thumbnailUrl ? (
          <div className="aspect-video w-36 overflow-hidden rounded-xl"><CoverImage src={lesson.thumbnailUrl} compact /></div>
        ) : <VideoThumb id={lesson.youtubeId} />}
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted"><span className={`rounded-full px-2 py-0.5 text-xs ${lesson.status === "PUBLISHED" ? "bg-teal-soft text-teal" : "bg-gold/20 text-gold-deep"}`}>{lesson.status === "PUBLISHED" ? "פורסם" : "טיוטה"}</span>{lesson.duration ? ` · ${lesson.duration}` : ""}</p>
          <h3 className="font-serif text-2xl text-navy">{lesson.title}</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action={moveLesson}>
            <input type="hidden" name="id" value={lesson.id} />
            <input type="hidden" name="direction" value="up" />
            <button className="h-10 border border-line px-3 text-sm" disabled={position === 0 || dirty} aria-label={`העלאת ${lesson.title}`}>העלאה</button>
          </form>
          <form action={moveLesson}>
            <input type="hidden" name="id" value={lesson.id} />
            <input type="hidden" name="direction" value="down" />
            <button className="h-10 border border-line px-3 text-sm" disabled={position === total - 1 || dirty} aria-label={`הורדת ${lesson.title}`}>הורדה</button>
          </form>
          <form action={setLessonStatus}>
            <input type="hidden" name="id" value={lesson.id} />
            <input type="hidden" name="status" value={lesson.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
            <button className="h-10 border border-navy px-3 text-sm">{lesson.status === "PUBLISHED" ? "העברה לטיוטה" : "פרסום"}</button>
          </form>
          <a className="inline-flex h-10 items-center px-3 text-sm underline" href={`https://www.youtube.com/watch?v=${lesson.youtubeId}`} target="_blank" rel="noopener noreferrer">תצוגה ביוטיוב</a>
        </div>
      </div>
      {dirty ? <p className="mt-3 text-sm text-gold-deep">שמרו את השיעור לפני הזזתו.</p> : null}
      <details className="mt-4 border-t border-line pt-4">
        <summary className="cursor-pointer text-navy">עריכת השיעור</summary>
      <form action={action} encType="multipart/form-data" className="mt-4 grid gap-4" onInput={() => setDirty(true)}>
        <input type="hidden" name="seriesId" value={seriesId} />
        <input type="hidden" name="id" value={lesson.id} />
        <label className="block">
          <span className="text-sm text-navy">שם השיעור</span>
          <input name="title" required minLength={2} defaultValue={lesson.title} className="mt-2 h-11 w-full border border-line px-3" />
        </label>
        <label className="block">
          <span className="text-sm text-navy">תיאור השיעור</span>
          <textarea name="summary" rows={2} defaultValue={lesson.summary} className="mt-2 w-full border border-line px-3 py-2 leading-7" />
        </label>
        <label className="block">
          <span className="text-sm text-navy">קישור לסרטון</span>
          <input name="youtubeUrl" required defaultValue={lesson.youtubeUrl} className="mt-2 h-11 w-full border border-line px-3" dir="ltr" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm text-navy">תאריך השיעור</span>
            <input name="recordedOn" inputMode="numeric" placeholder="2026-11-29" defaultValue={lesson.recordedOn} className="mt-2 h-11 w-full border border-line px-3" dir="ltr" />
          </label>
          <label className="block">
            <span className="text-sm text-navy">משך השיעור</span>
            <input name="duration" placeholder="45:00" defaultValue={lesson.duration} className="mt-2 h-11 w-full border border-line px-3" dir="ltr" />
          </label>
        </div>
        <label className="block">
          <span className="text-sm text-navy">הערות ומקורות</span>
          <textarea name="notes" rows={4} defaultValue={lesson.notes} className="mt-2 w-full border border-line px-3 py-2 leading-7" />
        </label>
        <ImagePicker name="thumbnail" label="תמונה חלופית" />
        {message ? <p role={ok ? "status" : "alert"} className={ok ? "text-sm text-teal" : "text-sm text-danger"}>{message}</p> : null}
        <div className="flex flex-wrap gap-3">
          <button name="intent" value="draft" disabled={pending} className="h-11 border border-navy px-4">{pending ? "שומר…" : "שמירת טיוטה"}</button>
          <button name="intent" value="publish" disabled={pending} className="h-11 bg-navy px-4 text-ivory">{pending ? "שומר…" : "שמירה ופרסום"}</button>
        </div>
      </form>
      <form action={deleteAction} className="mt-4 border-t border-line pt-4">
        <input type="hidden" name="id" value={lesson.id} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="confirm" />
          <span>אני מאשר למחוק את השיעור מהסדרה</span>
        </label>
        <button disabled={deleting} className="mt-3 h-10 border border-danger px-3 text-sm text-danger">מחיקה</button>
      </form>
      </details>
    </article>
  );
}

export function LessonManager({ seriesId, lessons, existingIds }: { seriesId: string; lessons: EditableLesson[]; existingIds: string[] }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const signature = lessons.map((lesson) => `${lesson.id}:${lesson.title}:${lesson.summary}:${lesson.status}:${lesson.youtubeUrl}:${lesson.duration}:${lesson.recordedOn}`).join("|");
  const [items, setItems] = useState(lessons);
  const [synced, setSynced] = useState(signature);
  const [notice, setNotice] = useState<FormState | null>(null);
  const [paste, setPaste] = useState("");
  const [rows, setRows] = useState<BulkRow[] | null>(null);
  const [bulkState, setBulkState] = useState<FormState>(idleForm);
  const [bulkPending, setBulkPending] = useState(false);
  const [singleState, setSingleState] = useState<FormState>(idleForm);
  const [singlePending, setSinglePending] = useState(false);
  const [singleUrl, setSingleUrl] = useState("");
  const [singleTitle, setSingleTitle] = useState("");
  const [singleHint, setSingleHint] = useState("");
  if (synced !== signature) {
    setSynced(signature);
    setItems(lessons);
  }

  async function dropOn(targetId: string, sourceId: string) {
    if (!sourceId || sourceId === targetId) return;
    const next = items.slice();
    const from = next.findIndex((item) => item.id === sourceId);
    const to = next.findIndex((item) => item.id === targetId);
    if (from < 0 || to < 0) return;
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setItems(next);
    const result = await reorderLessons(seriesId, next.map((item) => item.id));
    setNotice(result);
    router.refresh();
  }

  async function submitSingle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = event.nativeEvent instanceof SubmitEvent ? event.nativeEvent.submitter : null;
    const data = new FormData(event.currentTarget, submitter instanceof HTMLElement ? submitter : undefined);
    setSinglePending(true);
    const result = await saveLesson(idleForm, data);
    setSinglePending(false);
    setSingleState(result);
    if (result.ok) {
      setSingleUrl("");
      setSingleTitle("");
      setSingleHint("");
      router.refresh();
    }
  }

  async function submitBulk(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rows || rows.every((row) => row.error)) return;
    if (rows.some((row) => !row.error && row.title.trim().length < 2)) {
      setRows(rows.map((row) => (!row.error && row.title.trim().length < 2 ? { ...row, error: "יש להזין שם לשיעור." } : row)));
      return;
    }
    const data = new FormData(event.currentTarget);
    setBulkPending(true);
    const result = await addLessonsBulk(idleForm, data);
    setBulkPending(false);
    setBulkState(result);
    if (result.ok) {
      dialogRef.current?.close();
      setRows(null);
      setPaste("");
      router.refresh();
    }
  }

  function reviewLinks() {
    const lines = paste.split(/\n/).map((line) => line.trim()).filter(Boolean);
    if (lines.length === 0) {
      setRows([]);
      return;
    }
    const seen = new Set(existingIds);
    const ids = lines.map((line) => {
      const parsed = parseYoutubeUrl(line);
      return parsed.ok ? parsed.id : "";
    });
    const repeated = duplicateIds(ids.filter(Boolean));
    const first = new Map<string, number>();
    setRows(lines.map((url, index) => {
      const parsed = parseYoutubeUrl(url);
      if (!parsed.ok) return { key: `${index}-${url}`, url, id: "", title: "", summary: "", error: parsed.message };
      if (seen.has(parsed.id) || (repeated.has(parsed.id) && first.has(parsed.id))) {
        return { key: parsed.id + index, url, id: parsed.id, title: "", summary: "", error: "הסרטון כבר מופיע בסדרה או ברשימה." };
      }
      first.set(parsed.id, index);
      seen.add(parsed.id);
      return { key: parsed.id, url, id: parsed.id, title: "", summary: "", error: "" };
    }));
  }

  const singleVideo = singleUrl.trim() ? parseYoutubeUrl(singleUrl) : null;

  return (
    <section className="mt-12">
      <h2 className="font-serif text-3xl text-navy">שיעורי הסדרה</h2>
      <button type="button" className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 bg-navy px-5 text-ivory shadow-sm sm:w-auto sm:justify-start" onClick={() => dialogRef.current?.showModal()}>
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        הוספת מספר סרטונים
      </button>
      {notice?.message ? <p role={notice.ok ? "status" : "alert"} className="mt-4 text-sm">{notice.message}</p> : null}
      <div className="mt-6 space-y-4">
        {items.length === 0 ? <p className="border border-line bg-paper px-5 py-6 leading-8">עדיין אין שיעורים בסדרה. אפשר להוסיף סרטון אחד או כמה קישורים יחד.</p> : null}
        {items.map((lesson, index) => (
          <div key={lesson.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void dropOn(lesson.id, event.dataTransfer.getData("text/plain")); }}>
            <LessonCard lesson={lesson} seriesId={seriesId} position={index} total={items.length} />
          </div>
        ))}
      </div>

      <form onSubmit={submitSingle} className="mt-8 space-y-4 rounded-2xl border border-line bg-paper p-5 shadow-sm">
        <h3 className="font-serif text-2xl text-navy">הוספת שיעור</h3>
        <input type="hidden" name="seriesId" value={seriesId} />
        <label className="block">
          <span className="text-sm text-navy">קישור לסרטון</span>
          <input name="youtubeUrl" required value={singleUrl} onChange={(event) => { setSingleUrl(event.target.value); setSingleHint(""); }} className="mt-2 h-11 w-full border border-line bg-white px-3" dir="ltr" />
        </label>
        {singleVideo?.ok ? (
          <div className="flex items-center gap-4">
            <VideoThumb id={singleVideo.id} />
            <p className="text-sm text-teal">הקישור תקין.</p>
          </div>
        ) : singleVideo ? <p role="alert" className="text-sm text-danger">{singleVideo.message}</p> : null}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="h-10 border border-line px-3 text-sm"
            onClick={async () => {
              const result = await lookupYoutubeTitle(singleUrl);
              if (!result.ok) setSingleHint(result.message);
              else if (!singleTitle.trim()) setSingleTitle(result.title);
              else setSingleHint("השם כבר מולא, ולא שונה.");
            }}
          >
            ניסיון למשוך שם מהסרטון
          </button>
          {singleHint ? <p className="self-center text-sm text-muted">{singleHint}</p> : null}
        </div>
        <label className="block">
          <span className="text-sm text-navy">שם השיעור</span>
          <input name="title" required minLength={2} value={singleTitle} onChange={(event) => setSingleTitle(event.target.value)} className="mt-2 h-11 w-full border border-line bg-white px-3" />
        </label>
        <label className="block">
          <span className="text-sm text-navy">תיאור השיעור</span>
          <textarea name="summary" rows={2} className="mt-2 w-full border border-line bg-white px-3 py-2 leading-7" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm text-navy">תאריך השיעור</span>
            <input name="recordedOn" inputMode="numeric" placeholder="2026-11-29" className="mt-2 h-11 w-full border border-line bg-white px-3" dir="ltr" />
          </label>
          <label className="block">
            <span className="text-sm text-navy">משך השיעור</span>
            <input name="duration" placeholder="45:00" className="mt-2 h-11 w-full border border-line bg-white px-3" dir="ltr" />
          </label>
        </div>
        <label className="block">
          <span className="text-sm text-navy">הערות ומקורות</span>
          <textarea name="notes" rows={4} className="mt-2 w-full border border-line bg-white px-3 py-2 leading-7" />
        </label>
        {singleState.message ? <p role={singleState.ok ? "status" : "alert"} className={singleState.ok ? "text-sm" : "text-sm text-danger"}>{singleState.message}</p> : null}
        <div className="flex flex-wrap gap-3">
          <button name="intent" value="draft" disabled={singlePending} className="h-11 bg-navy px-4 text-ivory">הוספת שיעור</button>
          <button name="intent" value="publish" disabled={singlePending} className="h-11 border border-navy px-4">הוספה ופרסום</button>
        </div>
      </form>

      <dialog ref={dialogRef} className="w-[min(42rem,calc(100%-2rem))] border border-line bg-ivory p-0 text-ink backdrop:bg-navy/40">
        <form className="max-h-[85vh] overflow-y-auto p-5" onSubmit={submitBulk}>
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-serif text-2xl text-navy">הוספת מספר סרטונים</h3>
            <button type="button" className="text-sm underline" onClick={() => dialogRef.current?.close()}>סגירה</button>
          </div>
          <p className="mt-3 leading-7">הדביקו את קישורי הסרטונים, כל קישור בשורה נפרדת.</p>
          <input type="hidden" name="seriesId" value={seriesId} />
          <input type="hidden" name="entries" value={JSON.stringify((rows ?? []).filter((row) => !row.error).map((row) => ({ url: row.url, title: row.title, summary: row.summary })))} />
          <label className="mt-4 block">
            <span className="sr-only">קישורי סרטונים</span>
            <textarea value={paste} onChange={(event) => setPaste(event.target.value)} rows={6} className="w-full border border-line bg-white px-3 py-2 leading-7" dir="ltr" />
          </label>
          <button type="button" className="mt-3 h-10 border border-navy px-4" onClick={reviewLinks}>בדיקת הקישורים</button>
          {rows ? (
            <ul className="mt-5 space-y-4">
              {rows.length === 0 ? <li>לא נמצאו קישורים.</li> : null}
              {rows.map((row, index) => (
                <li key={row.key} className="border border-line bg-white p-4">
                  <p className="truncate text-sm" dir="ltr">{row.url}</p>
                  {row.error ? <p role="alert" className="mt-2 text-sm text-danger">{row.error}</p> : (
                    <div className="mt-3 space-y-3">
                      <VideoThumb id={row.id} />
                      <label className="block">
                        <span className="text-sm">שם השיעור</span>
                        <input value={row.title} onChange={(event) => setRows(rows.map((item, itemIndex) => itemIndex === index ? { ...item, title: event.target.value, error: "" } : item))} className="mt-2 h-11 w-full border border-line px-3" />
                      </label>
                      <label className="block">
                        <span className="text-sm">תיאור השיעור</span>
                        <textarea value={row.summary} onChange={(event) => setRows(rows.map((item, itemIndex) => itemIndex === index ? { ...item, summary: event.target.value } : item))} rows={2} className="mt-2 w-full border border-line px-3 py-2" />
                      </label>
                    </div>
                  )}
                  <button type="button" className="mt-3 text-sm underline" onClick={() => setRows(rows.filter((_, itemIndex) => itemIndex !== index))}>הסרת הקישור</button>
                </li>
              ))}
            </ul>
          ) : null}
          {bulkState.message ? <p role={bulkState.ok ? "status" : "alert"} className="mt-4 text-sm">{bulkState.message}</p> : null}
          <label className="mt-4 flex items-center gap-2">
            <input type="checkbox" name="publish" />
            <span>לפרסם את השיעורים מיד. בלי סימון הם נשמרים כטיוטה.</span>
          </label>
          <button disabled={bulkPending || !rows?.some((row) => !row.error)} className="mt-4 h-11 bg-navy px-4 text-ivory disabled:opacity-60">שמירת השיעורים</button>
        </form>
      </dialog>
    </section>
  );
}
