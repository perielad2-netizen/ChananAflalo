"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { logEvent, requireEnv } from "@/lib/env";
import { countRecentInquiries } from "@/lib/content";
import { clientAddress, hashWithSalt, isRateLimited, sameOrigin } from "@/lib/security";
import { getSettings } from "@/lib/settings";
import { type InquiryState } from "@/lib/forms";
import { deliverInquiry } from "@/lib/mail";
import { parseInquiry } from "@/lib/validation";

const WINDOW_MS = 60 * 60 * 1000;

export async function submitInquiry(_previous: InquiryState, formData: FormData): Promise<InquiryState> {
  const headerList = await headers();
  if (!sameOrigin(headerList.get("origin"), headerList.get("host"))) {
    return { ok: false, message: "השליחה נדחתה.", errors: {} };
  }

  const input = {
    name: String(formData.get("name") ?? ""),
    contact: String(formData.get("contact") ?? ""),
    topic: String(formData.get("topic") ?? ""),
    message: String(formData.get("message") ?? ""),
    preferredMethod: String(formData.get("preferredMethod") ?? ""),
    consent: formData.get("consent") === "yes" ? "yes" : "",
    company: String(formData.get("company") ?? ""),
  };
  const parsed = parseInquiry(input);
  if (!parsed.ok) {
    return { ok: false, message: parsed.errors.form ?? "יש לתקן את השדות המסומנים.", errors: parsed.errors };
  }

  try {
    const env = requireEnv();
    const settings = await getSettings();
    if (parsed.data.topic && !settings.inquiryTopics.includes(parsed.data.topic)) {
      return { ok: false, message: "יש לתקן את השדות המסומנים.", errors: { topic: "התחום שנבחר אינו פעיל." } };
    }
    const ipHash = hashWithSalt(env.RATE_LIMIT_SALT, clientAddress(headerList));
    const contactHash = hashWithSalt(env.RATE_LIMIT_SALT, parsed.data.contact);
    const recent = await countRecentInquiries(ipHash, contactHash, new Date(Date.now() - WINDOW_MS));
    if (isRateLimited(recent, env.INQUIRY_RATE_LIMIT)) {
      return { ok: false, message: "ניתן לשלוח מספר מוגבל של פניות בפרק זמן קצר. נסו שוב מאוחר יותר.", errors: {} };
    }
    await db.inquiry.create({
      data: {
        name: parsed.data.name,
        contact: parsed.data.contact,
        topic: parsed.data.topic,
        message: parsed.data.message,
        preferredMethod: parsed.data.preferredMethod,
        consent: true,
        ipHash,
        contactHash,
      },
    });
    await deliverInquiry({
      to: settings.email,
      name: parsed.data.name,
      contact: parsed.data.contact,
      topic: parsed.data.topic,
      message: parsed.data.message,
      preferredMethod: parsed.data.preferredMethod,
    });
  } catch {
    logEvent("inquiry_failed");
    return { ok: false, message: "השמירה לא הושלמה. נסו שוב בעוד זמן קצר.", errors: {} };
  }

  return { ok: true, message: "פנייתך התקבלה. ניצור עמך קשר בהתאם לפרטים שמסרת.", errors: {} };
}
