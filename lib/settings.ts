import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { defaultNav, readNav, readTopics, type NavFlags } from "@/lib/nav";

export const DEFAULT_WHATSAPP_MESSAGE =
  "שלום הרב חנן אפללו, הגעתי דרך האתר ואשמח לקבל מידע נוסף. תודה רבה.";

export type Settings = {
  siteName: string;
  subtitle: string;
  tagline: string;
  phone: string;
  email: string;
  whatsapp: string;
  whatsappMessage: string;
  address: string;
  showPhone: boolean;
  showEmail: boolean;
  showWhatsapp: boolean;
  heroTitle: string;
  heroBody: string;
  aboutTitle: string;
  aboutExcerpt: string;
  inquiryTitle: string;
  inquiryIntro: string;
  footerNote: string;
  seoTitle: string;
  seoDescription: string;
  allowIndexing: boolean;
  nav: NavFlags;
  inquiryTopics: string[];
  retentionDays: number;
  portraitMediaId: string | null;
  lessonsTitle: string;
  lessonsSubtitle: string;
  lessonsIntro: string;
  lessonsFeaturedTitle: string;
  lessonsRecentTitle: string;
  lessonsSeoTitle: string;
  lessonsSeoDescription: string;
  lessonsVisible: boolean;
  showLessonsHome: boolean;
  homeLessonsTitle: string;
  homeLessonsIntro: string;
  booksTitle: string;
  booksIntro: string;
  booksSeoTitle: string;
  booksSeoDescription: string;
  booksVisible: boolean;
  showBooksHome: boolean;
  homeBooksTitle: string;
  homeBooksIntro: string;
  homeBooksMediaId: string | null;
  booksOrderPhone: string;
};

export function defaultSettings(): Settings {
  return {
    siteName: "הרב חנן אפללו",
    subtitle: "בית הוראה ובית דין",
    tagline: "הלכה, רפואה ומשפט – מתוך אחריות, רגישות ומסורת",
    phone: "053-4259491",
    email: "chanan.aflalo@gmail.com",
    whatsapp: "",
    whatsappMessage: DEFAULT_WHATSAPP_MESSAGE,
    address: "",
    showPhone: true,
    showEmail: true,
    showWhatsapp: false,
    heroTitle: "בית הוראה ובית דין – הרב חנן אפללו",
    heroBody:
      "בית ההוראה עוסק במגוון תחומי ההלכה, תוך התמקדות מיוחדת בסוגיות המשלבות בין עולם ההלכה לעולם הרפואה, טהרת המשפחה וחיי האישות. לצד פעילות בית ההוראה, בית הדין עוסק בענייני ממונות ואבן העזר.\n\nמתוך מחויבות להלכה ולמסורת ישראל, אנו מבקשים להעניק מענה הלכתי מתוך רגישות, אחריות והבנה של המציאות האישית והמשפחתית.",
    aboutTitle: "אודות הרב חנן אפללו",
    aboutExcerpt:
      "הרב חנן אפללו עוסק בבירור שאלות הלכתיות במגוון תחומי החיים, בדגש על סוגיות הלכתיות הנוגעות לרפואה, טהרת המשפחה, חיי אישות ודיני ממונות ואבן העזר.",
    inquiryTitle: "יש לכם שאלה הלכתית?",
    inquiryIntro:
      "ניתן לכתוב את הפנייה כאן באתר, בלי לפתוח תוכנת דוא״ל או טלפון. בפניות הנוגעות לנושאים אישיים ורגישים, מומלץ לכתוב רק את מה שנדרש למענה.",
    footerNote: "המענה ניתן לפי סדר הפניות ובתיאום. אין באתר הבטחה למענה מיידי.",
    seoTitle: "הרב חנן אפללו – בית הוראה ובית דין",
    seoDescription:
      "בית הוראה ובית דין בראשות הרב חנן אפללו. בירור הלכתי בתחומי החיים, בדגש על הלכה ורפואה, טהרת המשפחה, חיי אישות, דיני ממונות ואבן העזר.",
    allowIndexing: false,
    nav: defaultNav(),
    inquiryTopics: readTopics(undefined),
    retentionDays: 365,
    portraitMediaId: null,
    lessonsTitle: "שיעורי תורה והלכה",
    lessonsSubtitle: "",
    lessonsIntro:
      "מגוון שיעורים בנושאי הלכה, רפואה, טהרת המשפחה ודיני ממונות, לעיון וללימוד בזמן המתאים לכם.\n\nבחרו בנושא המעניין אתכם וצפו בשיעורים מתוך סדרות הלימוד של הרב חנן אפללו.",
    lessonsFeaturedTitle: "סדרות נבחרות",
    lessonsRecentTitle: "שיעורים שפורסמו לאחרונה",
    lessonsSeoTitle: "",
    lessonsSeoDescription: "",
    lessonsVisible: true,
    showLessonsHome: true,
    homeLessonsTitle: "שיעורים נבחרים",
    homeLessonsIntro: "",
    booksTitle: "ספרי הרב",
    booksIntro: "גלו את ספרי הרב העוסקים בעולם ההלכה, הרפואה והמשפט העברי.",
    booksSeoTitle: "",
    booksSeoDescription: "",
    booksVisible: true,
    showBooksHome: true,
    homeBooksTitle: "ספרי הרב חנן אפללו",
    homeBooksIntro: "גלו את ספרי הרב העוסקים בעולם ההלכה, הרפואה והמשפט העברי.",
    homeBooksMediaId: null,
    booksOrderPhone: "",
  };
}

type SettingsRow = {
  siteName: string;
  subtitle: string;
  tagline: string;
  phone: string;
  email: string;
  whatsapp: string;
  whatsappMessage: string;
  address: string;
  showPhone: boolean;
  showEmail: boolean;
  showWhatsapp: boolean;
  heroTitle: string;
  heroBody: string;
  aboutTitle: string;
  aboutExcerpt: string;
  inquiryTitle: string;
  inquiryIntro: string;
  footerNote: string;
  seoTitle: string;
  seoDescription: string;
  allowIndexing: boolean;
  nav: Prisma.JsonValue;
  inquiryTopics: Prisma.JsonValue;
  retentionDays: number;
  portraitMediaId: string | null;
  lessonsTitle: string;
  lessonsSubtitle: string;
  lessonsIntro: string;
  lessonsFeaturedTitle: string;
  lessonsRecentTitle: string;
  lessonsSeoTitle: string;
  lessonsSeoDescription: string;
  lessonsVisible: boolean;
  showLessonsHome: boolean;
  homeLessonsTitle: string;
  homeLessonsIntro: string;
  booksTitle: string;
  booksIntro: string;
  booksSeoTitle: string;
  booksSeoDescription: string;
  booksVisible: boolean;
  showBooksHome: boolean;
  homeBooksTitle: string;
  homeBooksIntro: string;
  homeBooksMediaId: string | null;
  booksOrderPhone: string;
};

export function mapSettings(row: SettingsRow): Settings {
  return {
    ...row,
    nav: readNav(row.nav),
    inquiryTopics: readTopics(row.inquiryTopics),
  };
}

export async function getSettings() {
  const row = await db.siteSettings.findUnique({ where: { id: 1 } });
  return row ? mapSettings(row) : defaultSettings();
}

export function visibleChannels(settings: Settings) {
  return {
    phone: settings.showPhone && settings.phone.trim() ? settings.phone.trim() : "",
    email: settings.showEmail && settings.email.trim() ? settings.email.trim() : "",
    whatsapp: settings.showWhatsapp && settings.whatsapp.trim() ? settings.whatsapp.trim() : "",
    address: settings.address.trim(),
  };
}

export function whatsappNumber(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `972${digits.slice(1)}`;
  else if (!digits.startsWith("972") && digits.length === 9) digits = `972${digits}`;
  if (digits.length < 11 || digits.length > 15) return "";
  return digits;
}

export function whatsappHref(value: string, message = DEFAULT_WHATSAPP_MESSAGE) {
  const number = whatsappNumber(value);
  if (!number) return "";
  const text = message.trim() || DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
