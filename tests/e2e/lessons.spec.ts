import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";

function credentials() {
  return JSON.parse(readFileSync("tests/.credentials.json", "utf8")) as { email: string; password: string };
}

function testDatabase() {
  const url = process.env.TEST_DATABASE_URL ?? "";
  const name = new URL(url).pathname.replace(/^\//, "");
  if (name !== "chanan_aflalo_test") throw new Error("Refusing to use a database that is not the isolated test database.");
  return url;
}

const videos = [
  ["https://www.youtube.com/watch?v=aaaaaaaaaaa", "שיעור ראשון", "תיאור השיעור הראשון"],
  ["https://youtu.be/bbbbbbbbbbb", "שיעור שני", "תיאור השיעור השני"],
  ["https://www.youtube.com/shorts/ccccccccccc", "שיעור שלישי", "תיאור השיעור השלישי"],
  ["https://www.youtube.com/embed/ddddddddddd", "שיעור רביעי", "תיאור השיעור הרביעי"],
  ["https://www.youtube.com/watch?v=eeeeeeeeeee&list=PLabcdefghijklmnop&t=12s", "שיעור חמישי", "תיאור השיעור החמישי"],
] as const;

async function signIn(page: Page) {
  const { email, password } = credentials();
  await page.goto("/admin/login");
  await page.getByLabel("דוא״ל").fill(email);
  await page.getByLabel("סיסמה").fill(password);
  await page.getByRole("button", { name: "כניסה" }).click();
  await expect(page.getByRole("heading", { name: "לוח בקרה" })).toBeVisible();
}

test.beforeAll(async () => {
  const prisma = new PrismaClient({ datasources: { db: { url: testDatabase() } } });
  await prisma.lessonSeries.deleteMany({ where: { title: { in: ["הלכה ורפואה", "הלכה ורפואה (עותק)", "בדיקת נגן מוטמע"] } } });
  await prisma.$disconnect();
});

test.afterAll(async () => {
  const prisma = new PrismaClient({ datasources: { db: { url: testDatabase() } } });
  await prisma.lessonSeries.deleteMany({ where: { title: { in: ["הלכה ורפואה", "הלכה ורפואה (עותק)", "בדיקת נגן מוטמע"] } } });
  await prisma.$disconnect();
});

test("administrator manages a torah lesson series without a rebuild", async ({ page, request }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/שיעורי-תורה");
  await expect(page.getByRole("heading", { name: "שיעורי תורה והלכה" })).toBeVisible();
  await expect(page.getByText("השיעורים יופיעו כאן לאחר פרסומם")).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/lessons-empty.png", fullPage: true });

  await signIn(page);
  await page.getByRole("link", { name: "שיעורי תורה" }).click();
  await expect(page.getByRole("heading", { name: "שיעורי תורה" })).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/lessons-admin.png", fullPage: true });
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const placed = await page.evaluate(() => {
      const button = [...document.querySelectorAll("a")].find((item) => item.textContent?.includes("יצירת סדרת שיעורים"));
      const heading = [...document.querySelectorAll("h1")].find((item) => item.textContent === "שיעורי תורה");
      if (!button || !heading) return null;
      const buttonBox = button.getBoundingClientRect();
      const headingBox = heading.getBoundingClientRect();
      return { gap: Math.abs(buttonBox.right - headingBox.right), above: buttonBox.bottom <= headingBox.top + 1, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
    });
    expect(placed?.above).toBe(true);
    expect(placed?.gap ?? 99).toBeLessThan(8);
    expect(placed?.overflow).toBe(false);
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.getByRole("link", { name: "יצירת סדרת שיעורים" }).click();
  await expect(page.getByRole("heading", { name: "סדרת שיעורים חדשה" })).toBeVisible();
  await expect(page.getByLabel("שם מוסר השיעור")).toHaveCount(0);
  await expect(page.getByText("הגדרות SEO")).toHaveCount(0);
  await page.screenshot({ path: "docs/screenshots/lessons-create.png", fullPage: true });
  await page.getByLabel("שם סדרת השיעורים").fill("הלכה ורפואה");
  await page.getByLabel("תיאור קצר").fill("סדרת בדיקה מבודדת לניהול שיעורי תורה.");
  await page.getByLabel("תיאור מלא").fill("תיאור מלא של סדרת הבדיקה.");
  await page.getByLabel("קטגוריה").selectOption({ label: "הלכה ורפואה" });
  await page.getByLabel("הצגה בעמוד הבית").check();
  await page.getByRole("button", { name: "שמירת טיוטה" }).click();
  await expect(page.getByRole("heading", { name: "עריכת סדרת שיעורים" })).toBeVisible();

  await page.getByRole("button", { name: "הוספת מספר סרטונים" }).click();
  const box = page.getByLabel("קישורי סרטונים");
  await box.fill("https://evil.example/watch?v=abcdefghijk\nhttps://www.youtube.com/watch?v=aaaaaaaaaaa\nhttps://www.youtube.com/watch?v=aaaaaaaaaaa");
  await page.getByRole("button", { name: "בדיקת הקישורים" }).click();
  await expect(page.getByText("ניתן להוסיף רק קישורי YouTube.")).toBeVisible();
  await expect(page.getByText("הסרטון כבר מופיע בסדרה או ברשימה.")).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/lessons-bulk.png", fullPage: true });
  const dialog = page.getByRole("dialog");
  await box.fill(videos.map(([url]) => url).join("\n"));
  await page.getByRole("button", { name: "בדיקת הקישורים" }).click();
  for (const [url, title, summary] of videos) {
    const id = url.includes("youtu.be/") ? "bbbbbbbbbbb" : url.includes("shorts/") ? "ccccccccccc" : url.includes("embed/") ? "ddddddddddd" : url.includes("eeeeeeeeeee") ? "eeeeeeeeeee" : "aaaaaaaaaaa";
    const item = dialog.locator("li", { hasText: id });
    await item.getByLabel("שם השיעור").fill(title);
    await item.getByLabel("תיאור השיעור").fill(summary);
  }
  await page.getByRole("button", { name: "שמירת השיעורים" }).click();
  await expect(page.getByRole("heading", { name: "שיעור ראשון" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "שיעור חמישי" })).toBeVisible();
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const placed = await page.evaluate(() => {
      const button = [...document.querySelectorAll("button")].find((item) => item.textContent?.includes("הוספת מספר סרטונים"));
      const heading = [...document.querySelectorAll("h2")].find((item) => item.textContent === "שיעורי הסדרה");
      if (!button || !heading) return null;
      const buttonBox = button.getBoundingClientRect();
      const headingBox = heading.getBoundingClientRect();
      return { gap: Math.abs(buttonBox.right - headingBox.right), below: buttonBox.top >= headingBox.bottom - 1, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
    });
    expect(placed?.below).toBe(true);
    expect(placed?.gap ?? 99).toBeLessThan(8);
    expect(placed?.overflow).toBe(false);
  }
  await page.setViewportSize({ width: 1440, height: 900 });

  const fifth = page.locator("article", { has: page.getByRole("heading", { name: "שיעור חמישי" }) });
  await fifth.getByText("עריכת השיעור").click();
  await fifth.getByLabel("תיאור השיעור").fill("תיאור מעודכן לשיעור החמישי");
  await fifth.getByRole("button", { name: "שמירת טיוטה" }).click();
  await expect(fifth.getByRole("status")).toContainText("נשמר כטיוטה");
  const titles = page.locator("article h3");
  await expect(fifth.getByRole("button", { name: "העלאת שיעור חמישי" })).toBeEnabled();
  await fifth.getByRole("button", { name: "העלאת שיעור חמישי" }).focus();
  await page.keyboard.press("Enter");
  await expect(titles.nth(3)).toHaveText("שיעור חמישי");
  await page.getByRole("button", { name: "העלאת שיעור חמישי" }).click();
  await expect(titles.nth(2)).toHaveText("שיעור חמישי");
  await page.getByRole("button", { name: "העלאת שיעור חמישי" }).click();
  await expect(titles.nth(1)).toHaveText("שיעור חמישי");
  await page.getByRole("button", { name: "העלאת שיעור חמישי" }).click();
  await expect(titles.first()).toHaveText("שיעור חמישי");
  await page.reload();
  await expect(page.locator("article h3").first()).toHaveText("שיעור חמישי");
  await page.screenshot({ path: "docs/screenshots/lessons-editor.png", fullPage: true });

  await page.getByRole("button", { name: "שמירת טיוטה" }).first().click();
  await expect(page.getByText("הסדרה נשמרה כטיוטה.")).toBeVisible();
  const preview = page.waitForEvent("popup");
  await page.getByRole("link", { name: "תצוגה מקדימה" }).click();
  const previewPage = await preview;
  await expect(previewPage.getByText("תצוגה מקדימה למנהל")).toBeVisible();
  await expect(previewPage.getByRole("heading", { name: "הלכה ורפואה" })).toBeVisible();
  await previewPage.close();

  expect((await request.get("/שיעורי-תורה/הלכה-ורפואה")).status()).toBe(404);
  expect((await request.get("/שיעורי-תורה/הלכה-ורפואה/שיעור-ראשון")).status()).toBe(404);

  await page.getByRole("button", { name: "שמירה ופרסום" }).first().click();
  await expect(page.getByText("שיעורים בטיוטה נשארים חסויים")).toBeVisible();
  expect((await request.get("/שיעורי-תורה/הלכה-ורפואה")).status()).toBe(200);
  const hidden = await request.get("/שיעורי-תורה");
  expect(await hidden.text()).not.toContain("שיעור ראשון");

  for (const title of ["שיעור ראשון", "שיעור שני", "שיעור שלישי", "שיעור רביעי"]) {
    const lesson = page.locator("article", { has: page.getByRole("heading", { name: title }) });
    await lesson.getByRole("button", { name: "פרסום", exact: true }).click();
    await expect(lesson.getByRole("button", { name: "העברה לטיוטה" })).toBeVisible();
  }
  await page.goto("/שיעורי-תורה");
  await expect(page.getByText("4 שיעורים זמינים")).toBeVisible();
  await expect(page.getByRole("link", { name: "הלכה ורפואה" }).first()).toBeVisible();
  await expect(page.getByText("שיעור חמישי")).toHaveCount(0);
  await page.screenshot({ path: "docs/screenshots/lessons-library.png", fullPage: true });

  await page.goto("/admin/lessons");
  await page.getByRole("link", { name: "עריכה" }).click();
  const held = page.locator("article", { has: page.getByRole("heading", { name: "שיעור חמישי" }) });
  await held.getByRole("button", { name: "פרסום", exact: true }).click();
  await expect(held.getByRole("button", { name: "העברה לטיוטה" })).toBeVisible();
  await page.goto("/שיעורי-תורה");
  await expect(page.getByText("5 שיעורים זמינים")).toBeVisible();
  await page.getByRole("link", { name: "לצפייה בשיעורים" }).first().click();
  await expect(page.getByRole("heading", { name: "הלכה ורפואה" })).toBeVisible();
  await expect(page.getByText("5 שיעורים זמינים · הרב חנן אפללו")).toBeVisible();
  await expect(page).toHaveTitle(/הלכה ורפואה/);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("button", { name: "הפעלת השיעור" }).click();
  await expect(page.locator("iframe")).toHaveCount(1);
  await expect(page.locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/eeeeeeeeeee/);
  await page.locator("ol").getByRole("link", { name: "שיעור ראשון" }).click();
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(decodeURIComponent(page.url())).toContain("שיעור-ראשון");
  await expect.poll(async () => page.evaluate(() => {
    const header = document.querySelector("header");
    const title = document.querySelector("#series-top h1");
    if (!header || !title) return 1;
    return title.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
  })).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: "docs/screenshots/lessons-player-desktop.png", fullPage: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(overflow).toBe(false);

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.screenshot({ path: "docs/screenshots/lessons-player-tablet.png", fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "docs/screenshots/lessons-player-mobile.png", fullPage: true });
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(mobileOverflow).toBe(false);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  const serious = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
  expect(serious.map((item) => item.id)).toEqual([]);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "שיעורים נבחרים" })).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/lessons-home.png", fullPage: true });

  await page.goto("/admin/lessons");
  const card = page.locator("li", { has: page.getByRole("heading", { name: "הלכה ורפואה", exact: true }) });
  await card.getByRole("button", { name: "העברה לטיוטה" }).click();
  await expect(card.getByRole("button", { name: "פרסום", exact: true })).toBeVisible();
  expect((await request.get("/שיעורי-תורה/הלכה-ורפואה")).status()).toBe(404);
  await card.getByRole("button", { name: "פרסום", exact: true }).click();
  await expect(card.getByRole("button", { name: "העברה לטיוטה" })).toBeVisible();

  await card.getByRole("link", { name: "עריכה" }).click();
  await page.getByLabel("קישור לסרטון").last().fill("https://www.youtube.com/watch?v=fffffffffff");
  await page.getByLabel("שם השיעור").last().fill("שיעור שישי");
  await page.getByLabel("תיאור השיעור").last().fill("תיאור שנוסף אחרי הפרסום");
  await page.getByRole("button", { name: "הוספה ופרסום" }).click();
  await expect(page.getByRole("heading", { name: "שיעור שישי" })).toBeVisible();
  await page.goto("/שיעורי-תורה/הלכה-ורפואה/שיעור-שישי");
  await expect(page.getByRole("heading", { name: "שיעור שישי" })).toBeVisible();

  await page.goto("/צור-קשר");
  await expect(page.locator("iframe")).toHaveCount(0);
  expect((await request.get("/מאמרים/refuah-vehalacha")).status()).toBe(404);

  await page.goto("/admin/lessons");
  const copy = page.locator("li", { has: page.getByRole("heading", { name: "הלכה ורפואה", exact: true }) });
  await copy.getByRole("button", { name: "שכפול לטיוטה" }).click();
  await expect(page.getByText("טיוטה משוכפלת")).toBeVisible();
  expect((await request.get("/שיעורי-תורה?q=עותק")).status()).toBe(200);
  const copied = await request.get("/שיעורי-תורה?q=עותק");
  expect(await copied.text()).not.toContain("הלכה ורפואה (עותק)");
});
