export const NAV_KEYS = ["home", "about", "horaah", "refuah", "din", "lessons", "books", "articles", "sheelot", "contact"] as const;

export type NavKey = (typeof NAV_KEYS)[number];

export type NavFlags = Record<NavKey, boolean>;

export const defaultNav = (): NavFlags => ({
  home: true,
  about: true,
  horaah: true,
  refuah: true,
  din: true,
  lessons: true,
  books: true,
  articles: true,
  sheelot: true,
  contact: true,
});

export function readNav(value: unknown): NavFlags {
  const nav = defaultNav();
  if (!value || typeof value !== "object") return nav;
  for (const key of NAV_KEYS) {
    const flag = (value as Record<string, unknown>)[key];
    if (typeof flag === "boolean") nav[key] = flag;
  }
  return nav;
}

export type PublicNavItem = {
  href: string;
  label: string;
  key: NavKey;
};

export const PUBLIC_NAV: PublicNavItem[] = [
  { href: "/", label: "דף הבית", key: "home" },
  { href: "/אודות", label: "אודות הרב", key: "about" },
  { href: "/בית-ההוראה", label: "בית ההוראה", key: "horaah" },
  { href: "/הלכה-ורפואה", label: "הלכה ורפואה", key: "refuah" },
  { href: "/בית-הדין", label: "בית הדין", key: "din" },
  { href: "/שיעורי-תורה", label: "שיעורי תורה", key: "lessons" },
  { href: "/ספרי-הרב", label: "ספרי הרב", key: "books" },
  { href: "/מאמרים", label: "מאמרים", key: "articles" },
  { href: "/שאלות-ותשובות", label: "שאלות ותשובות", key: "sheelot" },
  { href: "/צור-קשר", label: "צור קשר", key: "contact" },
];

export function visibleNav(flags: NavFlags) {
  return PUBLIC_NAV.filter((item) => flags[item.key]);
}

export function sectionKeyForPath(path: string): NavKey | null {
  if (path === "אודות") return "about";
  if (path === "צור-קשר") return "contact";
  if (path === "שיעורי-תורה" || path.startsWith("שיעורי-תורה/")) return "lessons";
  if (path === "ספרי-הרב") return "books";
  if (path === "מאמרים" || path.startsWith("מאמרים/")) return "articles";
  if (path === "שאלות-ותשובות" || path.startsWith("שאלות-ותשובות/")) return "sheelot";
  if (path === "בית-ההוראה" || path.startsWith("בית-ההוראה/")) return "horaah";
  if (path === "הלכה-ורפואה" || path.startsWith("הלכה-ורפואה/")) return "refuah";
  if (path === "בית-הדין" || path.startsWith("בית-הדין/")) return "din";
  return null;
}

export const ADMIN_NAV = [
  { href: "/admin", label: "לוח בקרה" },
  { href: "/admin/content", label: "תוכן האתר" },
  { href: "/admin/pages", label: "תחומי פעילות" },
  { href: "/admin/about", label: "אודות הרב" },
  { href: "/admin/lessons", label: "שיעורי תורה" },
  { href: "/admin/books", label: "ספרי הרב" },
  { href: "/admin/articles", label: "מאמרים" },
  { href: "/admin/questions", label: "שאלות ותשובות" },
  { href: "/admin/inquiries", label: "פניות" },
  { href: "/admin/media", label: "תמונות ומדיה" },
  { href: "/admin/settings", label: "הגדרות האתר" },
] as const;

export const DEFAULT_INQUIRY_TOPICS = [
  "בית ההוראה",
  "הלכה ורפואה",
  "בית הדין",
  "נושא אישי – אבקש לפרט בשיחה",
  "אחר",
];

export function readTopics(value: unknown) {
  if (!Array.isArray(value)) return [...DEFAULT_INQUIRY_TOPICS];
  const topics = value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim()).slice(0, 20);
  return topics.length > 0 ? topics : [...DEFAULT_INQUIRY_TOPICS];
}

export function readStringList(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim());
}
