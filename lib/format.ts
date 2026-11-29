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
