import { createHash, randomBytes } from "node:crypto";

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function newToken() {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string) {
  return sha256(token);
}

export function clientAddress(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  const candidate = forwarded?.split(",")[0]?.trim() || headers.get("x-real-ip") || "local";
  return candidate.slice(0, 80);
}

export function hashWithSalt(salt: string, value: string) {
  return sha256(`${salt}:${value.trim().toLowerCase()}`);
}

export function sameOrigin(origin: string | null, host: string | null) {
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function safeAdminPath(value: string | null | undefined) {
  if (!value) return "/admin";
  if (!value.startsWith("/admin")) return "/admin";
  if (value.startsWith("//") || value.includes("\\") || value.includes("://")) return "/admin";
  return value;
}

const YOUTUBE = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{6,20})(?:[?&#].*)?$/;
const VIMEO = /^(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(\d{5,12})(?:[/?#].*)?$/;

export function embedSrc(url: string) {
  const value = url.trim();
  if (!value) return null;
  const youtube = value.match(YOUTUBE);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;
  const vimeo = value.match(VIMEO);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function isRateLimited(recentCount: number, limit: number) {
  return recentCount >= limit;
}

const SLUG = /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*(?:\/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*)*$/u;

export function isSafeSlug(value: string, allowSlash = false) {
  if (!value || value.length > 180) return false;
  if (!allowSlash && value.includes("/")) return false;
  if (value.includes("..") || value.includes("//")) return false;
  return SLUG.test(value);
}

export function slugify(input: string) {
  return input
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 160);
}

export function passwordIssues(password: string) {
  if (password.length < 12) return "הסיסמה חייבת לכלול 12 תווים לפחות.";
  if (password.length > 200) return "הסיסמה ארוכה מדי.";
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) {
    return "הסיסמה חייבת לכלול אות ומספר.";
  }
  return null;
}

export function imageKind(bytes: Uint8Array) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function isPdf(bytes: Uint8Array) {
  return bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
}

export function contrastRatio(foreground: string, background: string) {
  const lum = (hex: string) => {
    const value = hex.replace("#", "");
    const channels = [0, 2, 4].map((index) => {
      const channel = Number.parseInt(value.slice(index, index + 2), 16) / 255;
      return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const lighter = Math.max(lum(foreground), lum(background));
  const darker = Math.min(lum(foreground), lum(background));
  return (lighter + 0.05) / (darker + 0.05);
}

export function robotsFor(allowIndexing: boolean) {
  if (!allowIndexing) return { index: false, follow: false } as const;
  return { index: true, follow: true } as const;
}
