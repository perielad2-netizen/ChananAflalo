import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/lib/markdown";
import { readNav, sectionKeyForPath, visibleNav } from "@/lib/nav";
import { contrastRatio, embedSrc, isRateLimited, isSafeSlug, passwordIssues, robotsFor, safeAdminPath, sameOrigin, slugify } from "@/lib/security";
import { inquiryNotice, readSmtpConfig } from "@/lib/mail";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref, whatsappNumber } from "@/lib/settings";
import { isContact, parseInquiry } from "@/lib/validation";

describe("inquiry validation", () => {
  it("accepts an email message and rejects a phone number", () => {
    const result = parseInquiry({
      name: "דנה לוי",
      contact: "dana@example.com",
      topic: "נושא אישי – אבקש לפרט בשיחה",
      message: "שלום, אשמח למידע.",
      consent: "yes",
      company: "",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.contact).toBe("dana@example.com");
      expect(result.data.message).toBe("שלום, אשמח למידע.");
      expect(result.data.preferredMethod).toBe("EMAIL");
    }
    const phone = parseInquiry({ name: "דנה לוי", contact: "050-1234567", message: "שלום", consent: "yes", company: "" });
    expect(phone.ok).toBe(false);
  });

  it("rejects a missing consent and an invalid contact", () => {
    const result = parseInquiry({ name: "ד", contact: "abc", preferredMethod: "PHONE", consent: "", company: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.name).toBeTruthy();
      expect(result.errors.contact).toBeTruthy();
      expect(result.errors.consent).toBeTruthy();
    }
  });

  it("does not treat a honeypot submission as success", () => {
    const result = parseInquiry({ name: "דנה לוי", contact: "dana@example.com", preferredMethod: "EMAIL", consent: "yes", company: "bot" });
    expect(result.ok).toBe(false);
  });

  it("keeps a message written on the site and rejects one that is too long", () => {
    const ok = parseInquiry({ name: "דנה לוי", contact: "dana@example.com", message: "שלום, אבקש לחזור אליי.", preferredMethod: "EMAIL", consent: "yes", company: "" });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.data.message).toBe("שלום, אבקש לחזור אליי.");
    const tooLong = parseInquiry({ name: "דנה לוי", contact: "dana@example.com", message: "א".repeat(4001), consent: "yes", company: "" });
    const empty = parseInquiry({ name: "דנה לוי", contact: "dana@example.com", message: "", consent: "yes", company: "" });
    expect(empty.ok).toBe(false);
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.errors.message).toBeTruthy();
  });

  it("emails the message typed on the site", () => {
    const letter = inquiryNotice({ name: "דנה לוי", email: "dana@example.com", message: "שלום מהאתר" });
    expect(letter.subject).toBe("פנייה חדשה באתר");
    expect(letter.text.startsWith("שלום מהאתר")).toBe(true);
    expect(letter.text).toContain("dana@example.com");
    expect(readSmtpConfig({})).toBeNull();
    expect(readSmtpConfig({
      SMTP_HOST: "smtp.gmail.com",
      SMTP_USER: "chanan.aflalo@gmail.com",
      SMTP_PASSWORD: "app-password",
      SMTP_FROM: "chanan.aflalo@gmail.com",
    })?.port).toBe(587);
    expect(readSmtpConfig({ SMTP_HOST: "smtp.gmail.com", SMTP_USER: "not-an-email", SMTP_PASSWORD: "app-password" })).toBeNull();
  });

  it("builds a wa.me link and hides an empty number", () => {
    expect(whatsappNumber("053-4259491")).toBe("972534259491");
    expect(whatsappNumber("+972 53 425 9491")).toBe("972534259491");
    expect(whatsappNumber("00972534259491")).toBe("972534259491");
    const href = whatsappHref("053-4259491");
    expect(href.startsWith("https://wa.me/972534259491?text=")).toBe(true);
    expect(decodeURIComponent(href.split("text=")[1] ?? "")).toBe(DEFAULT_WHATSAPP_MESSAGE);
    expect(whatsappHref("053-4259491", "שלום")).toContain(encodeURIComponent("שלום"));
    expect(whatsappHref("")).toBe("");
    expect(whatsappHref("123")).toBe("");
  });

  it("recognizes email and phone", () => {
    expect(isContact("office@example.co.il")).toBe(true);
    expect(isContact("123")).toBe(false);
  });
});

describe("content safety", () => {
  it("strips scripts and javascript links from markdown", () => {
    const html = renderMarkdown("שלום\n\n<script>alert(1)</script>\n\n[קישור](javascript:alert(1))\n\n**מודגש**");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("<strong>מודגש</strong>");
  });

  it("allows only approved video hosts", () => {
    expect(embedSrc("https://www.youtube.com/watch?v=abcdefghijk")).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk");
    expect(embedSrc("https://youtu.be/abcdefghijk?t=12")).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk");
    expect(embedSrc("https://www.youtube.com/shorts/abcdefghijk")).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk");
    expect(embedSrc("https://vimeo.com/123456789")).toBe("https://player.vimeo.com/video/123456789");
    expect(embedSrc("https://evil.example/watch?v=abcdefghijk")).toBeNull();
    expect(embedSrc("javascript:alert(1)")).toBeNull();
  });

  it("keeps slugs and admin redirects inside the site", () => {
    expect(isSafeSlug("טהרת-המשפחה")).toBe(true);
    expect(isSafeSlug("../admin")).toBe(false);
    expect(isSafeSlug("בית-ההוראה/שבת", true)).toBe(true);
    expect(slugify("שאלות נפוצות!")).toBe("שאלות-נפוצות");
    expect(safeAdminPath("https://evil.example")).toBe("/admin");
    expect(safeAdminPath("/admin/inquiries")).toBe("/admin/inquiries");
    expect(sameOrigin("https://example.com", "example.com")).toBe(true);
    expect(sameOrigin("https://evil.example", "example.com")).toBe(false);
  });
});

describe("navigation and indexing", () => {
  it("hides disabled sections", () => {
    const flags = readNav({ contact: false, articles: false });
    const labels = visibleNav(flags).map((item) => item.label);
    expect(labels).not.toContain("צור קשר");
    expect(visibleNav(readNav({})).map((item) => item.label)).not.toContain("צור קשר");
    expect(labels).not.toContain("מאמרים");
    expect(labels).toContain("שיעורי תורה");
    expect(labels).toContain("ספרי הרב");
    expect(sectionKeyForPath("ספרי-הרב")).toBe("books");
    expect(sectionKeyForPath("הלכה-ורפואה/טהרת-המשפחה")).toBe("refuah");
    expect(sectionKeyForPath("שיעורי-תורה/סדרה")).toBe("lessons");
  });

  it("keeps staging out of search engines by default", () => {
    expect(robotsFor(false).index).toBe(false);
    expect(robotsFor(true).index).toBe(true);
  });
});

describe("passwords and rate limits", () => {
  it("requires a long mixed password", () => {
    expect(passwordIssues("short1")).toBeTruthy();
    expect(passwordIssues("longpassword")).toBeTruthy();
    expect(passwordIssues("longpassword1")).toBeNull();
  });

  it("limits repeated inquiries", () => {
    expect(isRateLimited(5, 5)).toBe(true);
    expect(isRateLimited(4, 5)).toBe(false);
  });
});

describe("color contrast", () => {
  it("keeps text colors at WCAG AA", () => {
    expect(contrastRatio("#14263d", "#f8f5ee")).toBeGreaterThanOrEqual(7);
    expect(contrastRatio("#1c1915", "#ffffff")).toBeGreaterThanOrEqual(7);
    expect(contrastRatio("#5c564c", "#f8f5ee")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#f8f5ee", "#14263d")).toBeGreaterThanOrEqual(7);
    expect(contrastRatio("#6e5730", "#f8f5ee")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#426c65", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#f8f5ee", "#426c65")).toBeGreaterThanOrEqual(4.5);
  });
});
