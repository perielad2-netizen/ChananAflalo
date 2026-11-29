import { expect, test, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC",
  "base64",
);

function credentials() {
  return JSON.parse(readFileSync("tests/.credentials.json", "utf8")) as { email: string; password: string };
}

function testDatabase() {
  const url = process.env.TEST_DATABASE_URL ?? "";
  const name = new URL(url).pathname.replace(/^\//, "");
  if (name !== "chanan_aflalo_test") throw new Error("Refusing to use a database that is not the isolated test database.");
  return url;
}

function prisma() {
  return new PrismaClient({ datasources: { db: { url: testDatabase() } } });
}

async function signIn(page: Page) {
  const { email, password } = credentials();
  await page.goto("/admin/login");
  await page.getByLabel("דוא״ל").fill(email);
  await page.getByLabel("סיסמה").fill(password);
  await page.getByRole("button", { name: "כניסה" }).click();
  await expect(page.getByRole("heading", { name: "לוח בקרה" })).toBeVisible();
}

async function noOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
}

async function visitorStatus(page: Page, path: string) {
  const context = await page.context().browser()!.newContext({ baseURL: "http://127.0.0.1:3000" });
  const response = await context.request.get(path);
  const status = response.status();
  await context.close();
  return status;
}

async function save(page: Page, name = "שמירה") {
  const posted = page.waitForResponse((response) => response.request().method() === "POST" && response.ok());
  await page.getByRole("button", { name }).click();
  await posted;
}

test.beforeAll(async () => {
  const db = prisma();
  await db.article.deleteMany({ where: { slug: { in: ["skira-article", "skira-cover"] } } });
  await db.question.deleteMany({ where: { slug: "skira-question" } });
  await db.book.deleteMany({ where: { title: "ספר בדיקת סקירה" } });
  await db.media.deleteMany({ where: { alt: "בדיקת סקירה באנר" } });
  await db.$disconnect();
});

test.afterAll(async () => {
  const db = prisma();
  await db.article.deleteMany({ where: { slug: { in: ["skira-article", "skira-cover"] } } });
  await db.question.deleteMany({ where: { slug: "skira-question" } });
  await db.book.deleteMany({ where: { title: "ספר בדיקת סקירה" } });
  await db.media.deleteMany({ where: { alt: "בדיקת סקירה באנר" } });
  await db.siteSettings.update({
    where: { id: 1 },
    data: {
      heroTitle: "בית הוראה ובית דין – הרב חנן אפללו",
      tagline: "הלכה, רפואה ומשפט – מתוך אחריות, רגישות ומסורת",
      aboutTitle: "אודות הרב חנן אפללו",
      inquiryTitle: "יש לכם שאלה הלכתית?",
      footerNote: "המענה ניתן לפי סדר הפניות ובתיאום. אין באתר הבטחה למענה מיידי.",
      seoTitle: "הרב חנן אפללו – בית הוראה ובית דין",
      phone: "",
      email: "",
      address: "",
      showPhone: false,
      showEmail: false,
      showWhatsapp: false,
      lessonsTitle: "שיעורי תורה והלכה",
      homeBooksTitle: "ספרי הרב חנן אפללו",
      homeBooksMediaId: null,
    },
  });
  await db.profileSection.update({ where: { key: "education" }, data: { body: "" } });
  const hub = await db.page.findUnique({ where: { slug: "בית-ההוראה" } });
  if (hub) {
    await db.page.update({
      where: { id: hub.id },
      data: { published: true, summary: hub.summary.replace(/ בדיקת סקירה$/, "") },
    });
  }
  await db.$disconnect();
});

test("public pages stay Hebrew, linked, and within the screen", async ({ page }) => {
  const paths = ["/", "/אודות", "/בית-ההוראה", "/הלכה-ורפואה", "/בית-הדין", "/שיעורי-תורה", "/ספרי-הרב", "/מאמרים", "/שאלות-ותשובות", "/צור-קשר", "/מדיניות-פרטיות", "/תנאי-שימוש", "/הצהרת-נגישות"];
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    for (const path of paths) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", "he");
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      expect(await noOverflow(page), `${path} ${viewport.width}`).toBe(true);
    }
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hrefs = await page.locator("a[href]").evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).getAttribute("href") ?? ""));
  const internal = [...new Set(hrefs.filter((href) => href.startsWith("/") && !href.startsWith("//")))];
  expect(internal.length).toBeGreaterThan(8);
  for (const href of internal) {
    const response = await page.request.get(href);
    expect(response.status(), href).toBeLessThan(400);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "פתיחת תפריט" }).click();
  await page.getByRole("navigation", { name: "ניווט במסך קטן" }).getByRole("link", { name: "ספרי הרב" }).click();
  await expect.poll(() => decodeURIComponent(new URL(page.url()).pathname)).toBe("/ספרי-הרב");
  await expect(page.getByText("הספרים יופיעו כאן לאחר פרסומם.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "השיעורים יופיעו כאן לאחר פרסומם" })).toHaveCount(0);
  await page.goto("/שיעורי-תורה");
  await expect(page.getByRole("heading", { name: "השיעורים יופיעו כאן לאחר פרסומם" })).toBeVisible();
  await page.goto("/מאמרים");
  await expect(page.getByText("טרם פורסמו מאמרים")).toBeVisible();
  await page.goto("/שאלות-ותשובות");
  await expect(page.getByText("טרם פורסמו שאלות ותשובות.")).toBeVisible();
});

test("homepage, lesson, and book copy updates the public pages", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/content");
  const hero = await page.getByLabel("כותרת ראשית").inputValue();
  const seo = await page.getByLabel("כותרת SEO").inputValue();
  const footer = await page.getByLabel("הערת תחתית").inputValue();
  await page.getByLabel("כותרת ראשית").fill("כותרת בדיקת סקירה");
  await page.getByLabel("כותרת SEO").fill("קידום בדיקת סקירה");
  await page.getByLabel("הערת תחתית").fill("הערת בדיקת סקירה");
  await save(page);
  await expect(page.getByRole("status")).toHaveText("תוכן דף הבית נשמר.");
  await page.goto("/");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("כותרת בדיקת סקירה");
  await expect(page).toHaveTitle("קידום בדיקת סקירה");
  await expect(page.getByText("הערת בדיקת סקירה").first()).toBeVisible();

  await page.goto("/admin/content");
  await page.getByLabel("כותרת ראשית").fill(hero);
  await page.getByLabel("כותרת SEO").fill(seo);
  await page.getByLabel("הערת תחתית").fill(footer);
  await save(page);
  await expect(page.getByRole("status")).toHaveText("תוכן דף הבית נשמר.");

  await page.goto("/admin/lessons/settings");
  const lessonsTitle = await page.getByLabel("כותרת העמוד").inputValue();
  await page.getByLabel("כותרת העמוד").fill("שיעורים בדיקת סקירה");
  await save(page, "שמירת ההגדרות");
  await expect(page.getByRole("status")).toHaveText("הגדרות עמוד השיעורים נשמרו.");
  await page.goto("/שיעורי-תורה");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("שיעורים בדיקת סקירה");
  await page.goto("/admin/lessons/settings");
  await page.getByLabel("כותרת העמוד").fill(lessonsTitle);
  await save(page, "שמירת ההגדרות");
  await expect(page.getByRole("status")).toHaveText("הגדרות עמוד השיעורים נשמרו.");

  await page.goto("/admin/books/settings");
  const booksTitle = await page.getByLabel("כותרת הבאנר בדף הבית").inputValue();
  const catalogTitle = await page.getByLabel("כותרת עמוד הספרים").inputValue();
  await page.getByLabel("כותרת הבאנר בדף הבית").fill("באנר בדיקת סקירה");
  await page.getByLabel("כותרת עמוד הספרים").fill("קטלוג בדיקת סקירה");
  await save(page, "שמירת ההגדרות");
  await expect(page.getByRole("status")).toHaveText("הגדרות הספרים נשמרו.");
  await page.goto("/");
  await page.reload();
  await expect(page.getByRole("link", { name: /באנר בדיקת סקירה/ })).toHaveAttribute("href", "/ספרי-הרב");
  await page.goto("/ספרי-הרב");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("קטלוג בדיקת סקירה");
  await page.goto("/admin/books/settings");
  await page.getByLabel("כותרת הבאנר בדף הבית").fill(booksTitle);
  await page.getByLabel("כותרת עמוד הספרים").fill(catalogTitle);
  await save(page, "שמירת ההגדרות");
  await expect(page.getByRole("status")).toHaveText("הגדרות הספרים נשמרו.");
});

test("contact details appear only when they are filled and shown", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/settings");
  const topics = await page.getByLabel("תחומי פנייה, שורה לכל תחום").inputValue();
  await page.getByLabel("טלפון", { exact: true }).fill("050-1234567");
  await page.getByLabel("הצגת הטלפון באתר").check();
  await page.getByLabel("דוא״ל", { exact: true }).fill("review@example.com");
  await page.getByLabel("הצגת הדוא״ל באתר").check();
  await page.getByLabel("כתובת").fill("רחוב בדיקת סקירה");
  await page.getByLabel("תחומי פנייה, שורה לכל תחום").fill(`${topics}\nבדיקת סקירה`);
  await save(page);
  await expect(page.getByRole("status")).toHaveText("ההגדרות נשמרו.");
  await page.goto("/צור-קשר");
  await page.reload();
  await expect(page.getByRole("link", { name: "050-1234567", exact: true })).toHaveAttribute("href", "tel:050-1234567");
  await expect(page.getByRole("link", { name: "טלפון 050-1234567" })).toHaveAttribute("href", "tel:050-1234567");
  const emails = page.getByRole("link", { name: "review@example.com", exact: true });
  await expect(emails).toHaveCount(2);
  await expect(emails.first()).toHaveAttribute("href", "mailto:review@example.com");
  await expect(page.getByText("רחוב בדיקת סקירה")).toHaveCount(2);
  await expect(page.getByLabel("תחום הפנייה (רשות)")).toContainText("בדיקת סקירה");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "050-1234567" }).first()).toBeVisible();

  await page.goto("/admin/settings");
  await page.getByLabel("הצגת הטלפון באתר").uncheck();
  await page.getByLabel("הצגת הדוא״ל באתר").uncheck();
  await page.getByLabel("טלפון", { exact: true }).fill("");
  await page.getByLabel("דוא״ל", { exact: true }).fill("");
  await page.getByLabel("כתובת").fill("");
  await page.getByLabel("תחומי פנייה, שורה לכל תחום").fill(topics);
  await save(page);
  await expect(page.getByRole("status")).toHaveText("ההגדרות נשמרו.");
  await page.goto("/צור-קשר");
  await page.reload();
  await expect(page.getByText("050-1234567")).toHaveCount(0);
  await expect(page.getByText("review@example.com")).toHaveCount(0);
  await expect(page.getByText("ערוצי הטלפון, הדוא״ל והוואטסאפ יופעלו רק לאחר שיוזנו פרטים מאושרים.")).toBeVisible();
});

test("articles and questions can be drafted, published, edited, and deleted", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/articles/new");
  await page.getByLabel("כותרת", { exact: true }).fill("מאמר בדיקת סקירה");
  await page.getByLabel("מזהה כתובת").fill("skira-article");
  await page.getByLabel("תקציר").fill("תקציר בדיקת סקירה");
  await page.getByLabel("תוכן ב־Markdown").fill("פסקת מאמר לבדיקת סקירה");
  await page.getByLabel("מצב").selectOption("DRAFT");
  await save(page);
  await expect(page).toHaveURL(/\/admin\/articles\/(?!new)/);
  const editor = page.url();
  expect(await visitorStatus(page, "/מאמרים/skira-article")).toBe(404);
  await page.goto("/מאמרים/skira-article");
  await expect(page.getByText("טיוטה — אינו גלוי לציבור")).toBeVisible();
  await page.goto(editor);

  await page.getByLabel("כותרת", { exact: true }).fill("מאמר בדיקת סקירה מעודכן");
  await page.getByLabel("מצב").selectOption("PUBLISHED");
  await save(page);
  await expect(page.getByRole("status")).toHaveText("המאמר נשמר.");
  await page.goto("/מאמרים/skira-article");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("מאמר בדיקת סקירה מעודכן");
  await expect(page.getByText("פסקת מאמר לבדיקת סקירה")).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("link", { name: "מאמר בדיקת סקירה מעודכן" })).toBeVisible();

  await page.goto("/admin/articles");
  await page.getByRole("link", { name: "עריכה" }).first().click();
  await page.getByLabel("מצב").selectOption("DRAFT");
  await save(page);
  await expect(page.getByRole("status")).toHaveText("המאמר נשמר.");
  expect(await visitorStatus(page, "/מאמרים/skira-article")).toBe(404);
  await page.getByRole("button", { name: "מחיקת המאמר" }).click();
  await expect(page).toHaveURL(/\/admin\/articles$/);
  expect(await visitorStatus(page, "/מאמרים/skira-article")).toBe(404);

  await page.goto("/admin/questions/new");
  await page.getByLabel("השאלה").fill("שאלה בדיקת סקירה");
  await page.getByLabel("מזהה כתובת").fill("skira-question");
  await page.getByLabel("תשובה ב־Markdown").fill("תשובה לבדיקת סקירה");
  await page.getByLabel("מצב").selectOption("PUBLISHED");
  await save(page);
  await expect(page).toHaveURL(/\/admin\/questions\/(?!new)/);
  await page.goto("/שאלות-ותשובות/skira-question");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("שאלה בדיקת סקירה");
  await expect(page.getByText("תשובה לבדיקת סקירה")).toBeVisible();
  await page.goBack();
  await page.getByLabel("השאלה").fill("שאלה בדיקת סקירה מעודכנת");
  await page.getByLabel("מצב").selectOption("DRAFT");
  await save(page);
  await expect(page.getByRole("status")).toHaveText("השאלה נשמרה.");
  expect(await visitorStatus(page, "/שאלות-ותשובות/skira-question")).toBe(404);
  await page.getByRole("button", { name: "מחיקת השאלה" }).click();
  await expect(page).toHaveURL(/\/admin\/questions$/);
});

test("an about section, an activity page, and a book follow draft and publish", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/about");
  const titles = page.getByLabel("כותרת מקטע");
  const bodies = page.getByLabel("תוכן");
  const count = await titles.count();
  let education = -1;
  for (let index = 0; index < count; index += 1) {
    if ((await titles.nth(index).inputValue()) === "לימודים") education = index;
  }
  expect(education).toBeGreaterThan(-1);
  await bodies.nth(education).fill("טקסט בדיקת סקירה לאודות");
  await save(page);
  await expect(page.getByRole("status")).toHaveText("עמוד האודות נשמר.");
  await page.goto("/אודות");
  await page.reload();
  await expect(page.getByRole("heading", { name: "לימודים" })).toBeVisible();
  await expect(page.getByText("טקסט בדיקת סקירה לאודות")).toBeVisible();
  await page.goto("/admin/about");
  await page.getByLabel("תוכן").nth(education).fill("");
  await save(page);
  await expect(page.getByRole("status")).toHaveText("עמוד האודות נשמר.");
  await page.goto("/אודות");
  await expect(page.getByRole("heading", { name: "לימודים" })).toHaveCount(0);

  const db = prisma();
  const hub = await db.page.findUnique({ where: { slug: "בית-ההוראה" } });
  await db.$disconnect();
  expect(hub).toBeTruthy();
  await page.goto(`/admin/pages/${hub!.id}`);
  const summary = await page.getByLabel("תקציר").inputValue();
  await page.getByLabel("תקציר").fill(`${summary} בדיקת סקירה`);
  await save(page);
  await expect(page.getByRole("status")).toHaveText("העמוד נשמר.");
  await page.goto("/בית-ההוראה");
  await page.reload();
  await expect(page.getByText(`${summary} בדיקת סקירה`)).toBeVisible();
  await page.goto(`/admin/pages/${hub!.id}`);
  await page.getByLabel("מפורסם").uncheck();
  await save(page);
  await expect(page.getByRole("status")).toHaveText("העמוד נשמר.");
  expect(await visitorStatus(page, "/בית-ההוראה")).toBe(404);
  await page.goto("/בית-ההוראה");
  await expect(page.getByText("טיוטה — העמוד אינו גלוי לציבור")).toBeVisible();
  await page.goto(`/admin/pages/${hub!.id}`);
  await page.getByLabel("מפורסם").check();
  await page.getByLabel("תקציר").fill(summary);
  await save(page);
  await expect(page.getByRole("status")).toHaveText("העמוד נשמר.");
  expect(await visitorStatus(page, "/בית-ההוראה")).toBe(200);

  await page.goto("/admin/books/new");
  await page.getByLabel("שם הספר").fill("ספר בדיקת סקירה");
  await page.getByLabel("תיאור הספר").fill("תיאור מוסתר");
  await page.getByRole("button", { name: "שמירת טיוטה" }).click();
  await expect(page.getByRole("status")).toHaveText("הספר נשמר.");
  await page.goto("/ספרי-הרב");
  await expect(page.getByRole("heading", { name: "ספר בדיקת סקירה" })).toHaveCount(0);
  await page.goto("/admin/books");
  const card = page.locator("li").filter({ has: page.getByRole("heading", { name: "ספר בדיקת סקירה" }) });
  await card.getByRole("link", { name: "עריכה" }).click();
  await page.getByLabel("תיאור הספר").fill("תיאור שפורסם לבדיקה");
  await page.getByLabel("מחיר, אם יש").fill("89");
  await page.getByRole("button", { name: "שמירה ופרסום" }).click();
  await expect(page.getByRole("status")).toHaveText("הספר נשמר.");
  await page.goto("/ספרי-הרב");
  await page.reload();
  await expect(page.getByRole("heading", { name: "ספר בדיקת סקירה" })).toBeVisible();
  await expect(page.getByText("תיאור שפורסם לבדיקה")).toBeVisible();
  await expect(page.getByText("₪89")).toBeVisible();
  await page.goto("/admin/books");
  const published = page.locator("li").filter({ has: page.getByRole("heading", { name: "ספר בדיקת סקירה" }) });
  await published.getByRole("button", { name: "הסתרה" }).click();
  await expect(published.getByText("מוסתר")).toBeVisible();
  await page.goto("/ספרי-הרב");
  await expect(page.getByRole("heading", { name: "ספר בדיקת סקירה" })).toHaveCount(0);
  await page.goto("/admin/books");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("li").filter({ has: page.getByRole("heading", { name: "ספר בדיקת סקירה" }) }).getByRole("button", { name: "מחיקה" }).click();
  await expect(page.getByRole("heading", { name: "ספר בדיקת סקירה" })).toHaveCount(0);
});

test("a cover image is public, and deleting it clears the banner", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/articles/new");
  await page.getByLabel("כותרת", { exact: true }).fill("מאמר עם תמונה");
  await page.getByLabel("מזהה כתובת").fill("skira-cover");
  await page.getByLabel("תקציר").fill("תקציר תמונה");
  await page.getByLabel("תוכן ב־Markdown").fill("תוכן עם תמונה");
  await page.getByLabel("מצב").selectOption("PUBLISHED");
  await page.getByLabel("תמונת שער").setInputFiles({ name: "cover.png", mimeType: "image/png", buffer: png });
  await page.getByLabel("טקסט חלופי לתמונה").fill("תמונת בדיקת סקירה");
  await save(page);
  await expect(page).toHaveURL(/\/admin\/articles\/(?!new)/);
  await page.goto("/מאמרים/skira-cover");
  await page.reload();
  const cover = page.locator("img[alt='תמונת בדיקת סקירה']");
  await expect(cover).toBeVisible();
  const src = await cover.getAttribute("src");
  expect(src).toContain("/media/");
  expect((await page.request.get(src!)).status()).toBe(200);
  await page.goto("/admin/articles");
  await page.getByRole("link", { name: "עריכה" }).first().click();
  await page.getByRole("button", { name: "מחיקת המאמר" }).click();
  await expect(page).toHaveURL(/\/admin\/articles$/);

  await page.goto("/admin/books/settings");
  await page.getByLabel("תמונת הבאנר").setInputFiles({ name: "banner.png", mimeType: "image/png", buffer: png });
  await save(page, "שמירת ההגדרות");
  await expect(page.getByRole("status")).toHaveText("הגדרות הספרים נשמרו.");
  await page.goto("/");
  const banner = page.getByRole("link", { name: /ספרי הרב חנן אפללו/ });
  await expect(banner.locator("img")).toBeVisible();
  await page.goto("/admin/media");
  const item = page.locator("li").filter({ has: page.locator("img[alt='ספרי הרב חנן אפללו']") }).first();
  await item.getByRole("button", { name: "מחיקה" }).click();
  await expect(page.locator("img[alt='ספרי הרב חנן אפללו']")).toHaveCount(0);
  await page.goto("/");
  await page.reload();
  await expect(page.getByRole("link", { name: /ספרי הרב חנן אפללו/ }).locator("img")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /ספרי הרב חנן אפללו/ }).locator("svg")).toBeVisible();
});

test("admin screens stay in Hebrew and on the screen", async ({ page }) => {
  await signIn(page);
  const paths = ["/admin", "/admin/content", "/admin/pages", "/admin/about", "/admin/lessons", "/admin/lessons/new", "/admin/books", "/admin/books/new", "/admin/books/settings", "/admin/articles", "/admin/questions", "/admin/inquiries", "/admin/media", "/admin/settings"];
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    for (const path of paths) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      expect(await noOverflow(page), `${path} ${viewport.width}`).toBe(true);
    }
  }
});
