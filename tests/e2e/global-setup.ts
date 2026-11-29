import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

function loadEnv() {
  try {
    const text = readFileSync(".env", "utf8");
    for (const line of text.split("\n")) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
    }
  } catch {
    // already exported
  }
}

function databaseName(url: string) {
  return new URL(url).pathname.replace(/^\//, "");
}

export default async function globalSetup() {
  loadEnv();
  const site = process.env.SITE_URL ?? "";
  if (!site.includes("127.0.0.1") && !site.includes("localhost")) {
    throw new Error("Refusing to create the test administrator outside localhost.");
  }
  const databaseUrl = process.env.TEST_DATABASE_URL ?? "";
  if (databaseName(databaseUrl) !== "chanan_aflalo_test") {
    throw new Error("Refusing to migrate or seed because TEST_DATABASE_URL is not the isolated test database.");
  }
  process.env.DATABASE_URL = databaseUrl;
  execSync("npx prisma migrate deploy", { stdio: "inherit", env: process.env });
  execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  const email = "admin@example.com";
  const password = "Test-admin-pass-19";
  const prisma = new PrismaClient();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (!existing) {
    await prisma.adminUser.create({
      data: { email, name: "מנהל בדיקות", passwordHash: await bcrypt.hash(password, 12) },
    });
  }
  await prisma.$disconnect();
  mkdirSync("tests", { recursive: true });
  writeFileSync("tests/.credentials.json", JSON.stringify({ email, password }));
}
