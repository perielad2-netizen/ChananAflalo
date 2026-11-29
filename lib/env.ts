import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32),
  RATE_LIMIT_SALT: z.string().min(8),
  SITE_URL: z.string().url(),
  MEDIA_DIR: z.string().min(1).default("./data/media"),
  COOKIE_SECURE: z.enum(["true", "false"]).optional(),
  INQUIRY_RATE_LIMIT: z.coerce.number().int().min(1).max(50).default(5),
  ADMIN_EMAIL: z.string().optional().default(""),
  ADMIN_PASSWORD: z.string().optional().default(""),
});

export type AppEnv = z.infer<typeof schema>;

export function siteUrl() {
  return (process.env.SITE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
}

export function cookieSecure() {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return siteUrl().startsWith("https://");
}

export function requireEnv(): AppEnv {
  const parsed = schema.safeParse({
    ...process.env,
    MEDIA_DIR: process.env.MEDIA_DIR || "./data/media",
    INQUIRY_RATE_LIMIT: process.env.INQUIRY_RATE_LIMIT || "5",
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || "",
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "",
  });
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join("."));
    console.error(JSON.stringify({ event: "env_invalid", fields }));
    throw new Error("Invalid environment");
  }
  return parsed.data;
}

export function logEvent(event: string, extra?: Record<string, string | number | boolean>) {
  console.error(JSON.stringify({ event, ...extra, at: new Date().toISOString() }));
}
