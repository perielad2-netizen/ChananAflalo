const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

const HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
  "www.youtu.be",
]);

export type YoutubeParse = { ok: true; id: string } | { ok: false; message: string };

export function parseYoutubeUrl(raw: string): YoutubeParse {
  const value = raw.trim();
  if (!value) return { ok: false, message: "חסר קישור לסרטון." };
  if (value.length > 500) return { ok: false, message: "הקישור ארוך מדי." };
  if (/[\s<>"'`]/.test(value) || value.includes("\\")) {
    return { ok: false, message: "הקישור אינו נתמך." };
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, message: "הקישור אינו כתובת תקינה." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, message: "מותרים רק קישורי http או https." };
  }
  if (url.username || url.password) return { ok: false, message: "הקישור אינו נתמך." };
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!HOSTS.has(host)) return { ok: false, message: "ניתן להוסיף רק קישורי YouTube." };

  let id = "";
  if (host === "youtu.be" || host === "www.youtu.be") {
    id = decodeURIComponent(url.pathname.split("/").filter(Boolean)[0] ?? "");
  } else {
    const parts = url.pathname.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
    const head = parts[0] ?? "";
    if (head === "watch") id = url.searchParams.get("v") ?? "";
    else if (head === "embed" || head === "shorts" || head === "live" || head === "v") id = parts[1] ?? "";
    else id = url.searchParams.get("v") ?? "";
  }
  id = id.trim();
  if (!VIDEO_ID.test(id)) return { ok: false, message: "לא ניתן לזהות סרטון YouTube בקישור הזה." };
  return { ok: true, id };
}

export function isYoutubeId(value: string) {
  return VIDEO_ID.test(value);
}

export function youtubeEmbedUrl(id: string) {
  if (!VIDEO_ID.test(id)) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
}

export function youtubeWatchUrl(id: string) {
  if (!VIDEO_ID.test(id)) return null;
  return `https://www.youtube.com/watch?v=${id}`;
}

export function duplicateIds(ids: string[]) {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return duplicates;
}
