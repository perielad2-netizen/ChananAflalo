"use client";

import { useState } from "react";
import { CoverImage } from "@/components/site/cover-image";
import { isYoutubeId, youtubeThumbnailSources } from "@/lib/youtube";

export function YoutubeImage({ id, compact = false, mark = "center", quality = "high" }: { id: string; compact?: boolean; mark?: "center" | "corner"; quality?: "high" | "compact" }) {
  const sources = youtubeThumbnailSources(id, quality);
  const [index, setIndex] = useState(0);
  if (!isYoutubeId(id) || index >= sources.length) return <CoverImage src="" compact={compact} mark={mark} />;
  return <CoverImage src={sources[index] ?? ""} compact={compact} mark={mark} onUnavailable={() => setIndex((value) => value + 1)} />;
}
