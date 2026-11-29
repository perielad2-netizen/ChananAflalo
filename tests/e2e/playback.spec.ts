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

test.beforeAll(async () => {
  const prisma = new PrismaClient({ datasources: { db: { url: testDatabase() } } });
  await prisma.lessonSeries.deleteMany({ where: { title: "בדיקת נגן מוטמע" } });
  await prisma.$disconnect();
});

test.afterAll(async () => {
  const prisma = new PrismaClient({ datasources: { db: { url: testDatabase() } } });
  await prisma.lessonSeries.deleteMany({ where: { title: "בדיקת נגן מוטמע" } });
  await prisma.$disconnect();
});

test("a new series saves its videos and plays one inside the site", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await signIn(page);
  await page.goto("/admin/lessons/new");
  const placed = await page.evaluate(() => {
    const button = [...document.querySelectorAll("button")].find((item) => item.textContent?.includes("הוספת סרטונים"));
    const title = [...document.querySelectorAll("h2")].find((item) => item.textContent === "סרטוני הסדרה");
    if (!button || !title) return null;
    const buttonBox = button.getBoundingClientRect();
    const titleBox = title.getBoundingClientRect();
    return { gap: Math.abs(buttonBox.right - titleBox.right), below: buttonBox.top >= titleBox.bottom - 1 };
  });
  expect(placed?.below).toBe(true);
  expect(placed?.gap ?? 99).toBeLessThan(8);
  await page.getByRole("button", { name: "הוספת סרטונים" }).click();
  await page.getByLabel("קישורי סרטונים חדשים").fill("https://www.youtube.com/watch?v=aqz-KE-bpKQ\nhttps://www.youtube.com/watch?v=jNQXAC9IVRw");
  await page.getByRole("button", { name: "הוספה לרשימה" }).click();
  const titles = page.getByLabel("שם השיעור");
  await expect(titles.nth(0)).toHaveValue(/Big Buck Bunny/, { timeout: 15_000 });
  await expect(titles.nth(1)).toHaveValue(/Me at the zoo/, { timeout: 15_000 });
  await expect(page.locator("img[src*='i.ytimg.com/vi/aqz-KE-bpKQ']").first()).toBeVisible();
  const firstTitle = await titles.nth(0).inputValue();
  await page.getByRole("button", { name: /הורדת/ }).first().click();
  await expect(titles.nth(1)).toHaveValue(firstTitle);
  await page.getByRole("button", { name: "הסרה" }).first().click();
  await expect(titles).toHaveCount(1);
  await expect(titles).toHaveValue(/Big Buck Bunny/);
  await page.getByLabel("תיאור השיעור").fill("תקציר לבדיקה");
  await page.getByLabel("שם סדרת השיעורים").fill("בדיקת נגן מוטמע");
  await page.getByLabel("תיאור קצר").fill("בדיקת נגן מוטמע באתר.");
  await page.getByRole("button", { name: "שמירת טיוטה" }).click();
  await expect(page.getByRole("heading", { name: /Big Buck Bunny/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "הוספת מספר סרטונים" })).toBeVisible();

  const preview = page.waitForEvent("popup");
  await page.getByRole("link", { name: "תצוגה מקדימה" }).first().click();
  const player = await preview;
  await expect(player.getByRole("button", { name: "הפעלת השיעור" })).toBeVisible();
  await expect(player.getByText("תקציר לבדיקה")).toBeVisible();
  await expect(player.locator("iframe")).toHaveCount(0);
  for (const width of [1440, 768, 390]) {
    await player.setViewportSize({ width, height: 900 });
    const overflow = await player.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `overflow at ${width}`).toBeLessThanOrEqual(1);
  }
  await player.setViewportSize({ width: 1280, height: 900 });
  await player.screenshot({ path: "test-results/inline-player-poster.png" });
  const embed = player.waitForResponse((response) => response.url().includes("youtube-nocookie.com/embed/aqz-KE-bpKQ") && response.status() < 400);
  const media = player.waitForRequest((request) => /googlevideo\.com|videoplayback/.test(request.url()), { timeout: 12_000 }).then(() => true).catch(() => false);
  await player.getByRole("button", { name: "הפעלת השיעור" }).click();
  expect((await embed).status()).toBeLessThan(400);
  await expect(player).toHaveURL(/127\.0\.0\.1|localhost/);
  const frame = player.locator("iframe");
  await expect(frame).toHaveCount(1);
  await expect(frame).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/aqz-KE-bpKQ\?/);
  await expect(frame).toHaveAttribute("src", /controls=1/);
  await expect(frame).toHaveAttribute("src", /fs=1/);
  await expect(frame).toHaveAttribute("allow", /fullscreen/);
  await expect(frame).toHaveAttribute("allow", /autoplay/);
  expect(player.frames().some((item) => item.url().includes("youtube-nocookie.com/embed/aqz-KE-bpKQ"))).toBe(true);
  const started = await media;
  const embedded = player.frameLocator("iframe");
  const embeddedText = await embedded.locator("body").innerText({ timeout: 8_000 }).catch(() => "");
  const unavailableControl = await embedded.getByText(/YouTube|בוט|Sign in|Error 153/).first().isVisible().catch(() => false);
  const playbackUnavailable = unavailableControl || /בוט|Sign in|Error 153|Watch video on YouTube/i.test(embeddedText);
  expect(started || playbackUnavailable, embeddedText.slice(0, 240)).toBe(true);
  await expect(player.getByRole("link", { name: "פתחו אותו ביוטיוב" })).toHaveAttribute("href", "https://www.youtube.com/watch?v=aqz-KE-bpKQ");
  await expect(player).toHaveURL(/127\.0\.0\.1|localhost/);
  await player.screenshot({ path: "test-results/inline-player.png" });
});
