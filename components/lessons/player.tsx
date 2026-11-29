"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { YoutubeImage } from "@/components/site/youtube-image";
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
    return <p className="rounded-2xl border border-line bg-paper p-6 leading-8 shadow-sm">לא ניתן להציג את הסרטון.</p>;
  }

  return (
    <div>
      <div className="aspect-video w-full overflow-hidden rounded-2xl bg-navy shadow-[0_18px_40px_-24px_rgba(20,38,61,0.65)]">
        {active ? (
          <iframe
            className="size-full"
            src={`${embed}&autoplay=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button type="button" className="group relative flex size-full items-center justify-center text-ivory" onClick={() => flushSync(() => setActive(true))}>
            <span className="absolute inset-0">
              <YoutubeImage id={videoId} mark="corner" quality="high" />
            </span>
            <span className="absolute inset-0 bg-navy/25 transition group-hover:bg-navy/35" aria-hidden="true" />
            <span className="relative flex flex-col items-center gap-3 px-6 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-ivory text-navy shadow-[0_12px_30px_rgba(0,0,0,0.28)] sm:size-20" aria-hidden="true">
                <svg viewBox="0 0 16 16" className="ms-1 size-7 sm:size-8"><path d="M5 3.2 L12.8 8 L5 12.8 Z" fill="currentColor" /></svg>
              </span>
              <span className="font-serif text-2xl drop-shadow">הפעלת השיעור</span>
              <span className="max-w-md text-sm text-ivory/90">הסרטון יופעל כאן, ורק אחרי הלחיצה.</span>
            </span>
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
