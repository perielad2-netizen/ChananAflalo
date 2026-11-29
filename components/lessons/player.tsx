"use client";

import { useEffect, useState } from "react";
import { youtubeEmbedUrl, youtubeWatchUrl } from "@/lib/youtube";

export function LessonPlayer({ videoId, title }: { videoId: string; title: string }) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const top = document.getElementById("series-top");
    const header = document.querySelector("header");
    if (!top || !header) return;
    const overlap = header.getBoundingClientRect().bottom - top.getBoundingClientRect().top;
    if (overlap > 0) window.scrollBy(0, -overlap - 12);
  }, [videoId]);
  const embed = youtubeEmbedUrl(videoId);
  const watch = youtubeWatchUrl(videoId);
  if (!embed || !watch) {
    return <p className="border border-line bg-paper p-6 leading-8">לא ניתן להציג את הסרטון.</p>;
  }

  return (
    <div>
      <div className="aspect-video w-full overflow-hidden bg-navy">
        {active ? (
          <iframe
            className="size-full"
            src={embed}
            title={title}
            allow="encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button type="button" className="flex size-full flex-col items-center justify-center gap-4 px-6 text-center text-ivory" onClick={() => setActive(true)}>
            <span className="flex size-16 items-center justify-center rounded-full border border-gold" aria-hidden="true">
              <svg viewBox="0 0 16 16" className="ms-1 size-5"><path d="M5 3.5 L12.5 8 L5 12.5 Z" fill="currentColor" /></svg>
            </span>
            <span className="font-serif text-2xl">הפעלת השיעור</span>
            <span className="max-w-md text-sm text-ivory/80">הסרטון ייטען רק לאחר לחיצה, מיוטיוב.</span>
          </button>
        )}
      </div>
      <p className="mt-3 text-sm leading-7 text-muted">
        אם הסרטון אינו זמין או שההטמעה חסומה,{" "}
        <a className="text-navy underline decoration-gold underline-offset-4" href={watch} rel="noopener noreferrer" target="_blank">
          פתחו אותו ביוטיוב
        </a>
        .
      </p>
    </div>
  );
}
