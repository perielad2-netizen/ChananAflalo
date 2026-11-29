"use client";

import { useEffect, useRef, useState } from "react";

function BrandedMark({ compact = false, mark = "center" }: { compact?: boolean; mark?: "center" | "corner" }) {
  const logo = compact ? "h-8 w-auto rounded-md bg-ivory p-0.5" : "h-12 w-auto rounded-xl bg-ivory px-1.5 py-1 shadow-sm";
  if (mark === "corner") {
    return (
      <div className="relative size-full bg-[radial-gradient(circle_at_50%_40%,#243e5c,#14263d)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-given-vertical.png" alt="" className={`absolute start-3 top-3 ${logo}`} />
      </div>
    );
  }
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_40%,#243e5c,#14263d)] text-ivory">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-given-vertical.png" alt="" className={logo} />
      {compact ? null : <span className="font-serif text-sm">שיעור</span>}
    </div>
  );
}

function unavailable(image: HTMLImageElement) {
  return image.naturalWidth > 0 && image.naturalWidth < 200;
}

export function CoverImage({ src, className = "size-full object-cover", compact = false, mark = "center" }: { src: string; className?: string; compact?: boolean; mark?: "center" | "corner" }) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState(src);
  if (current !== src) {
    setCurrent(src);
    setFailed(false);
  }
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && unavailable(image)) setFailed(true);
  }, [current]);
  if (!src || failed) return <BrandedMark compact={compact} mark={mark} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imageRef}
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
      onLoad={(event) => {
        if (unavailable(event.currentTarget)) setFailed(true);
      }}
    />
  );
}
