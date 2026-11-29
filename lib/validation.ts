import { z } from "zod";
import { embedSrc, isSafeSlug } from "@/lib/security";

export type ContactMethod = "PHONE" | "EMAIL" | "EITHER";

export type InquiryInput = {
  name: string;
  contact: string;
  topic: string;
  message: string;
  preferredMethod: ContactMethod;
  consent: true;
};

export function isEmail(value: string) {
  const trimmed = value.trim();
  return trimmed.length >= 6 && trimmed.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isContact(value: string) {
  const trimmed = value.trim();
  if (trimmed.length < 6 || trimmed.length > 120) return false;
  if (trimmed.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15 && /^[+0-9][0-9\s()-]*$/.test(trimmed);
}

export function parseInquiry(input: Record<string, string>) {
  const errors: Record<string, string> = {};
  const name = (input.name ?? "").trim().replace(/\s+/g, " ");
  const contact = (input.contact ?? "").trim();
  const topic = (input.topic ?? "").trim();
  const message = (input.message ?? "").trim();
  const company = (input.company ?? "").trim();

  if (company) errors.form = "השליחה לא הושלמה.";
  if (name.length < 2) errors.name = "יש להזין שם.";
  else if (name.length > 80) errors.name = "השם ארוך מדי.";
  if (!isEmail(contact)) errors.contact = "יש להזין כתובת דוא״ל תקינה.";
  if (topic.length > 80) errors.topic = "התחום ארוך מדי.";
  if (message.length < 2) errors.message = "יש לכתוב את ההודעה.";
  else if (message.length > 4000) errors.message = "ההודעה ארוכה מדי.";
  if (input.consent !== "yes") errors.consent = "יש לאשר את מדיניות הפרטיות.";

  if (Object.keys(errors).length > 0) return { ok: false as const, errors };
  return {
    ok: true as const,
    data: {
      name,
      contact,
      topic,
      message,
      preferredMethod: "EMAIL" as const,
      consent: true as const,
    },
  };
}

export const articleSchema = z.object({
  title: z.string().trim().min(2, "יש להזין כותרת.").max(180),
  slug: z.string().trim().min(1).max(180).refine((value) => isSafeSlug(value), "מזהה הכתובת אינו תקין."),
  excerpt: z.string().trim().max(400),
  body: z.string().max(100_000),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  videoUrl: z.string().trim().max(300).refine((value) => value === "" || embedSrc(value) !== null, "ניתן להטמיע רק קישור YouTube או Vimeo."),
  seoTitle: z.string().trim().max(180),
  seoDescription: z.string().trim().max(300),
  tags: z.string().trim().max(300),
  categoryId: z.string().trim().max(40),
});

export const pageSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(1).max(180).refine((value) => isSafeSlug(value, true), "מזהה הכתובת אינו תקין."),
  kicker: z.string().trim().max(120),
  summary: z.string().trim().max(600),
  body: z.string().max(100_000),
  section: z.enum(["horaah", "refuah", "din", "legal", "general"]),
  parentSlug: z.string().trim().max(180),
  disclaimer: z.string().trim().max(1000),
  seoTitle: z.string().trim().max(180),
  seoDescription: z.string().trim().max(300),
  topics: z.string().max(4000),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const questionSchema = z.object({
  title: z.string().trim().min(2).max(220),
  slug: z.string().trim().min(1).max(180).refine((value) => isSafeSlug(value), "מזהה הכתובת אינו תקין."),
  answer: z.string().max(100_000),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  seoTitle: z.string().trim().max(180),
  seoDescription: z.string().trim().max(300),
  categoryId: z.string().trim().max(40),
});

export function splitTopics(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 40);
}

export function splitTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 12);
}
