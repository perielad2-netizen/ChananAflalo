import { expect, test, type Page } from "@playwright/test";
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

async function signIn(page: Page) {
  const { email, password } = credentials();
  await page.goto("/admin/login");
  await page.getByLabel("דוא״ל").fill(email);
  await page.getByLabel("סיסמה").fill(password);
  await page.getByRole("button", { name: "כניסה" }).click();
  await expect(page.getByRole("heading", { name: "לוח בקרה" })).toBeVisible();
}

async function cleanup() {
  const prisma = new PrismaClient({ datasources: { db: { url: testDatabase() } } });
  await prisma.book.deleteMany({ where: { title: { in: ["ספר בדיקה ראשון", "ספר בדיקה שני"] } } });
  await prisma.siteSettings.update({
    where: { id: 1 },
    data: {
      homeBooksTitle: "ספרי הרב חנן אפללו",
      homeBooksIntro: "גלו את ספרי הרב העוסקים בעולם ההלכה, הרפואה והמשפט העברי.",
      booksOrderPhone: "",
      showBooksHome: true,
      booksVisible: true,
    },
  });
  await prisma.$disconnect();
}

test.beforeAll(cleanup);
test.afterAll(cleanup);

test("the rabbi can publish books and visitors order by phone", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await signIn(page);
  await page.goto("/admin/books/settings");
  await page.getByLabel("כותרת הבאנר בדף הבית").fill("ספרי הרב חנן אפללו");
  await page.getByLabel("טלפון להזמנה").fill("050-1111111");
  await page.getByRole("button", { name: "שמירת ההגדרות" }).click();
  await expect(page.getByText("הגדרות הספרים נשמרו.")).toBeVisible();

  await page.goto("/admin/books/new");
  await page.getByLabel("שם הספר").fill("ספר בדיקה ראשון");
  await page.getByLabel("תיאור הספר").fill("עיון בהלכה ורפואה.");
  await page.getByLabel("מחיר, אם יש").fill("89");
  await page.getByLabel("טלפון להזמנת הספר").fill("052-2222222");
  await page.getByRole("button", { name: "שמירה ופרסום" }).click();
  await expect(page.getByRole("heading", { name: "ספר בדיקה ראשון" })).toBeVisible();

  await page.goto("/admin/books/new");
  await page.getByLabel("שם הספר").fill("ספר בדיקה שני");
  await page.getByLabel("תיאור הספר").fill("עיון במשפט העברי.");
  await page.getByRole("button", { name: "שמירה ופרסום" }).click();
  await expect(page.getByRole("heading", { name: "ספר בדיקה שני" })).toBeVisible();
  await page.getByRole("button", { name: "העלאת ספר בדיקה שני" }).click();
  await expect(page.getByRole("heading", { name: "ספר בדיקה שני" })).toBeVisible();

  await page.goto("/");
  const banner = page.getByRole("link", { name: /ספרי הרב חנן אפללו/ });
  await expect(banner).toBeVisible();
  await expect(banner).toHaveAttribute("href", "/ספרי-הרב");
  await expect(page.getByText("ספר בדיקה ראשון")).toHaveCount(0);
  await banner.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "docs/screenshots/books-banner.png" });
  await banner.click();
  await expect(page.getByRole("heading", { level: 1, name: "ספרי הרב" })).toBeVisible();
  const titles = page.getByRole("heading", { level: 2 });
  await expect(titles.nth(0)).toHaveText("ספר בדיקה שני");
  await expect(titles.nth(1)).toHaveText("ספר בדיקה ראשון");
  await expect(page.getByText("עיון בהלכה ורפואה.")).toBeVisible();
  await expect(page.getByText("₪89")).toBeVisible();
  const order = page.getByRole("link", { name: "להזמנת הספר" });
  await expect(order.first()).toHaveAttribute("href", "tel:0501111111");
  await expect(order.nth(1)).toHaveAttribute("href", "tel:0522222222");
  await page.screenshot({ path: "docs/screenshots/books-catalog.png", fullPage: true });

  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `overflow at ${width}`).toBeLessThanOrEqual(1);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/admin/books");
  const hidden = page.locator("li").filter({ has: page.getByRole("heading", { name: "ספר בדיקה שני" }) });
  await hidden.getByRole("button", { name: "הסתרה" }).click();
  await expect(hidden.getByText("מוסתר")).toBeVisible();
  await page.goto("/ספרי-הרב");
  await expect(page.getByRole("heading", { name: "ספר בדיקה שני" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "ספר בדיקה ראשון" })).toBeVisible();
  await page.goto("/admin/books");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("li").filter({ has: page.getByRole("heading", { name: "ספר בדיקה שני" }) }).getByRole("button", { name: "מחיקה" }).click();
  await expect(page.getByRole("heading", { name: "ספר בדיקה שני" })).toHaveCount(0);
});
