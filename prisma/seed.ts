import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { passwordIssues } from "../lib/security";
import { articleCategories, draftArticles, lessonCategories, pages, profileSeed, questionCategories, settingsSeed } from "./content";

const prisma = new PrismaClient();

async function main() {
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: settingsSeed,
  });

  for (const section of profileSeed) {
    await prisma.profileSection.upsert({
      where: { key: section.key },
      update: {},
      create: section,
    });
  }

  for (const page of pages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: {},
      create: {
        slug: page.slug,
        title: page.title,
        kicker: page.kicker ?? "",
        summary: page.summary ?? "",
        body: page.body,
        section: page.section,
        parentSlug: page.parentSlug ?? "",
        sortOrder: page.sortOrder,
        disclaimer: page.disclaimer ?? "",
        topics: page.topics ?? [],
        reviewPending: page.reviewPending ?? false,
        seoTitle: page.title,
        seoDescription: page.seoDescription ?? page.summary ?? "",
        published: true,
      },
    });
  }

  for (const category of [...articleCategories, ...questionCategories, ...lessonCategories]) {
    await prisma.category.upsert({
      where: { slug: `${category.kind}-${category.slug}` },
      update: {},
      create: {
        slug: `${category.kind}-${category.slug}`,
        name: category.name,
        kind: category.kind,
        sortOrder: category.sortOrder,
      },
    });
  }

  for (const article of draftArticles) {
    const category = await prisma.category.findUnique({ where: { slug: `article-${article.category}` } });
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: {},
      create: {
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        body: article.body,
        status: "DRAFT",
        categoryId: category?.id,
        tags: article.tags,
        seoTitle: article.title,
        seoDescription: article.excerpt,
      },
    });
  }

  const admins = await prisma.adminUser.count();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (admins === 0 && email && password) {
    const issue = passwordIssues(password);
    if (issue) throw new Error(issue);
    await prisma.adminUser.create({
      data: { email, name: "מנהל האתר", passwordHash: await bcrypt.hash(password, 12) },
    });
    console.log("admin_created");
  } else {
    console.log(admins === 0 ? "admin_missing" : "admin_exists");
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(JSON.stringify({ event: "seed_failed" }));
    console.error(error instanceof Error ? error.message : "seed failed");
    await prisma.$disconnect();
    process.exit(1);
  });
