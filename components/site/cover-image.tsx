"use client";

import { useState } from "react";

export function CoverImage({ src, className = "size-full object-cover" }: { src: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div className="flex size-full items-center justify-center bg-navy font-serif text-xl text-ivory">שיעור</div>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" referrerPolicy="no-referrer" className={className} onError={() => setFailed(true)} />
  );
}
