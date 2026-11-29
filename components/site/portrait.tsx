import { Emblem } from "@/components/site/emblem";

export function Portrait({ src, alt }: { src?: string | null; alt?: string }) {
  if (src) {
    return (
      <figure className="overflow-hidden border border-line bg-paper">
        {/* User-provided photograph. Dimensions vary, so the frame keeps a stable ratio. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt || "הרב חנן אפללו"} className="aspect-[4/5] w-full object-cover" />
      </figure>
    );
  }

  return (
    <figure className="flex aspect-[4/5] flex-col items-center justify-center border border-line bg-navy px-8 text-center text-ivory">
      <Emblem tone="dark" className="size-24" />
      <figcaption className="mt-6 font-serif text-2xl">מקום שמור לתצלום</figcaption>
      <p className="mt-3 text-sm leading-7 text-ivory/80">התצלום יתווסף לאחר קבלת תמונה מקורית של הרב חנן אפללו. אין באתר דיוקן מומצא.</p>
    </figure>
  );
}
