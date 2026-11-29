const dateFormat = new Intl.DateTimeFormat("he-IL", {
  timeZone: "Asia/Jerusalem",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dateTimeFormat = new Intl.DateTimeFormat("he-IL", {
  timeZone: "Asia/Jerusalem",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDate(value: Date | null | undefined) {
  if (!value) return "";
  return dateFormat.format(value);
}

export function formatDateTime(value: Date) {
  return dateTimeFormat.format(value);
}

export function formatDuration(seconds: number | null | undefined) {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return "";
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

export function parseDuration(value: string) {
  const text = value.trim();
  if (!text) return null;
  const parts = text.split(":");
  if (parts.length > 3 || parts.some((part) => !/^\d{1,5}$/.test(part))) return Number.NaN;
  const numbers = parts.map((part) => Number(part));
  const [hours, minutes, secs] = numbers.length === 3 ? numbers : numbers.length === 2 ? [0, numbers[0], numbers[1]] : [0, 0, numbers[0]];
  if (minutes >= 60 || secs >= 60 || hours > 24) return Number.NaN;
  const total = hours * 3600 + minutes * 60 + secs;
  return total <= 86_400 ? total : Number.NaN;
}

export function jerusalemYear() {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jerusalem", year: "numeric" }).format(new Date());
}

export const METHOD_LABELS = {
  PHONE: "טלפון",
  EMAIL: "דוא״ל",
  EITHER: "ללא העדפה",
} as const;

export const INQUIRY_STATUS_LABELS = {
  NEW: "חדשה",
  IN_PROGRESS: "בטיפול",
  CLOSED: "נסגרה",
} as const;

export const CONTENT_STATUS_LABELS = {
  DRAFT: "טיוטה",
  PUBLISHED: "פורסם",
} as const;
