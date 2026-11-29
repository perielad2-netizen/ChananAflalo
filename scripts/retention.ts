import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const days = settings?.retentionDays ?? 365;
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const result = await prisma.inquiry.deleteMany({ where: { createdAt: { lt: cutoff } } });
  console.log(JSON.stringify({ event: "retention_complete", deleted: result.count, days }));
}

main()
  .catch(() => {
    console.error(JSON.stringify({ event: "retention_failed" }));
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
