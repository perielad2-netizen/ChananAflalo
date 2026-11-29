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
    <figure className="flex aspect-[4/5] flex-col items-center justify-center border border-line bg-ivory px-6 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-given-vertical.png" alt="" className="w-full max-w-xs" />
      <figcaption className="mt-6 font-serif text-2xl text-navy">מקום שמור לתצלום</figcaption>
      <p className="mt-3 text-sm leading-7 text-muted">התצלום יתווסף לאחר קבלת תמונה מקורית של הרב חנן אפללו. אין באתר דיוקן מומצא.</p>
    </figure>
  );
}
