import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

function credentials() {
  return JSON.parse(readFileSync("tests/.credentials.json", "utf8")) as { email: string; password: string };
}

const viewports = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("homepage is Hebrew, RTL, and does not overflow", async ({ page }) => {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "he");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("בית הוראה ובית דין");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(overflow, `${viewport.width}`).toBe(false);
  }
});

test("public navigation reaches the main sections", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("link", { name: "בית ההוראה" }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("בית הוראה");
  await page.goto("/הלכה-ורפואה");
  await expect(page.getByText("אינו מהווה ייעוץ רפואי")).toBeVisible();
  await page.goto("/הלכה-ורפואה/הפסקת-היריון");
  await expect(page.getByText("כל מקרה מצריך התייחסות פרטנית, ואין להסיק ממקרה אחד על מקרה אחר")).toBeVisible();
  await page.goto("/בית-הדין");
  await expect(page.getByRole("link", { name: "בירור בנוגע לפנייה לבית הדין" })).toBeVisible();
  await page.goto("/מאמרים");
  await expect(page.getByText("טרם פורסמו מאמרים")).toBeVisible();
  await page.goto("/שאלות-ותשובות");
  await expect(page.getByText("אינה הופכת מאליה")).toBeVisible();
});

test("books page asks visitors to call about buying books", async ({ page }) => {
  await page.goto("/ספרי-הרב");
  await expect(page.getByText("לרכישת ספרים צרו קשר בטלפון")).toBeVisible();
  await expect(page.getByRole("link", { name: "053-4259491" }).first()).toBeVisible();
});

test("contact form validates and stores a minimal callback", async ({ page }) => {
  await page.goto("/צור-קשר");
  await page.getByRole("button", { name: "שליחת פנייה אישית" }).click();
  await expect(page.getByText("יש להזין שם.")).toBeVisible();
  await page.getByLabel("שם").fill("בדיקת מערכת");
  await page.getByLabel("דוא״ל", { exact: true }).fill("visitor@example.com");
  await page.getByLabel("תוכן ההודעה", { exact: true }).fill("הודעת בדיקה מתוך האתר");
  await page.getByLabel("תחום הפנייה (רשות)").selectOption({ label: "נושא אישי – אבקש לפרט בשיחה" });
  await page.getByRole("checkbox", { name: /מדיניות הפרטיות/ }).check();
  await page.getByRole("button", { name: "שליחת פנייה אישית" }).click();
  await expect(page.getByRole("status")).toHaveText("פנייתך התקבלה. ניצור עמך קשר בהתאם לפרטים שמסרת.");
  await page.goto("/שאלות-ותשובות?q=בדיקת");
  await expect(page.getByText("בדיקת מערכת")).toHaveCount(0);
  await expect(page.getByText("הודעת בדיקה מתוך האתר")).toHaveCount(0);
  const { email, password } = credentials();
  await page.goto("/admin/login");
  await page.getByLabel("דוא״ל").fill(email);
  await page.getByLabel("סיסמה").fill(password);
  await page.getByRole("button", { name: "כניסה" }).click();
  await expect(page.getByRole("heading", { name: "לוח בקרה" })).toBeVisible();
  await page.goto("/admin/inquiries");
  await page.getByRole("link", { name: /בדיקת מערכת/ }).first().click();
  await expect(page.getByText("הודעת בדיקה מתוך האתר")).toBeVisible();
  await expect(page.getByText("visitor@example.com")).toBeVisible();
  await expect(page.getByText("אופן יצירת קשר מועדף")).toHaveCount(0);
});

test("WhatsApp uses the saved number and opening message, and hides when turned off", async ({ page }) => {
  const { email, password } = credentials();
  await page.goto("/admin/login");
  await page.getByLabel("דוא״ל").fill(email);
  await page.getByLabel("סיסמה").fill(password);
  await page.getByRole("button", { name: "כניסה" }).click();
  await expect(page.getByRole("heading", { name: "לוח בקרה" })).toBeVisible();
  await page.goto("/admin/settings");
  await page.getByLabel("וואטסאפ", { exact: true }).fill("053-4259491");
  await page.getByLabel("הצגת כפתור וואטסאפ").check();
  await page.getByLabel("הודעת פתיחה בוואטסאפ").fill("שלום הרב חנן אפללו, הגעתי דרך האתר ואשמח לקבל מידע נוסף. תודה רבה.");
  await page.getByRole("button", { name: "שמירה" }).click();
  await expect(page.getByRole("status")).toHaveText("ההגדרות נשמרו.");

  for (const viewport of [
    { width: 390, height: 844, name: "phone" },
    { width: 768, height: 1024, name: "tablet" },
    { width: 1440, height: 900, name: "desktop" },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    const homeLinks = page.getByRole("link", { name: "צור קשר בווטסאפ" });
    await expect(homeLinks).toHaveCount(2);
    await expect(homeLinks.first()).toHaveAttribute("href", /wa\.me\/972534259491\?text=/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(overflow, viewport.name).toBe(false);
    await page.screenshot({ path: `docs/screenshots/whatsapp-home-${viewport.name}.png`, fullPage: false });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/צור-קשר");
  await expect(page.getByRole("link", { name: "צור קשר בווטסאפ" })).toHaveCount(2);
  await page.screenshot({ path: "docs/screenshots/whatsapp-contact.png", fullPage: false });
  await page.goto("/בית-ההוראה");
  await expect(page.getByRole("link", { name: "צור קשר בווטסאפ" })).toHaveCount(1);

  await page.goto("/admin/settings");
  await page.getByLabel("הצגת כפתור וואטסאפ").uncheck();
  await page.getByLabel("וואטסאפ", { exact: true }).fill("");
  await page.getByRole("button", { name: "שמירה" }).click();
  await expect(page.getByRole("status")).toHaveText("ההגדרות נשמרו.");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "צור קשר בווטסאפ" })).toHaveCount(0);
});

test("draft articles and the admin area stay private", async ({ page }) => {
  const response = await page.goto("/מאמרים/refuah-vehalacha");
  expect(response?.status()).toBe(404);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("administrator can sign in and preview a draft", async ({ page }) => {
  const { email, password } = credentials();
  await page.goto("/admin/login");
  await page.getByLabel("דוא״ל").fill(email);
  await page.getByLabel("סיסמה").fill(password);
  await page.getByRole("button", { name: "כניסה" }).click();
  await expect(page.getByRole("heading", { name: "לוח בקרה" })).toBeVisible();
  await page.goto("/מאמרים/refuah-vehalacha");
  await expect(page.getByText("טיוטה — אינו גלוי לציבור")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("שאלות הלכתיות במפגש");
});

test("pages meet serious accessibility rules", async ({ page }) => {
  for (const path of ["/", "/בית-ההוראה", "/הלכה-ורפואה", "/צור-קשר", "/admin/login"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    expect(serious, `${path} ${serious.map((item) => item.id).join(",")}`).toEqual([]);
  }
});

test("captures review screenshots", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.screenshot({ path: "docs/screenshots/home-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.screenshot({ path: "docs/screenshots/home-mobile.png", fullPage: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [path, name] of [
    ["/בית-ההוראה", "beit-horaah"],
    ["/הלכה-ורפואה", "halacha-refuah"],
    ["/בית-הדין", "beit-din"],
    ["/שאלות-ותשובות", "questions"],
    ["/צור-קשר", "contact"],
  ] as const) {
    await page.goto(path);
    await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: true });
  }
  const { email, password } = credentials();
  await page.goto("/admin/login");
  await page.getByLabel("דוא״ל").fill(email);
  await page.getByLabel("סיסמה").fill(password);
  await page.getByRole("button", { name: "כניסה" }).click();
  await expect(page.getByRole("heading", { name: "לוח בקרה" })).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/admin-dashboard.png", fullPage: true });
  await page.goto("/מאמרים/refuah-vehalacha");
  await page.screenshot({ path: "docs/screenshots/article-draft.png", fullPage: true });
});
