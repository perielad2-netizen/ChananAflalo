import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { cookieSecure, logEvent, requireEnv } from "@/lib/env";
import { hashToken, hashWithSalt, newToken, passwordIssues } from "@/lib/security";

const COOKIE = "ca_session";
const SESSION_HOURS = 12;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LIMIT = 5;

let dummyHash = "";

async function timingPad() {
  if (!dummyHash) dummyHash = await bcrypt.hash("timing-pad-not-a-password", 12);
  return dummyHash;
}

export async function hashPassword(password: string) {
  const issue = passwordIssues(password);
  if (issue) throw new Error(issue);
  return bcrypt.hash(password, 12);
}

export async function getCurrentAdmin() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt.getTime() < Date.now()) {
    if (session) await db.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  return { id: session.user.id, email: session.user.email, name: session.user.name };
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function login(email: string, password: string, ipHash: string) {
  const normalized = email.trim().toLowerCase();
  const keyHash = hashWithSalt(requireEnv().RATE_LIMIT_SALT, `${normalized}|${ipHash}`);
  const since = new Date(Date.now() - LOGIN_WINDOW_MS);
  await db.loginAttempt.deleteMany({ where: { createdAt: { lt: since } } });
  const attempts = await db.loginAttempt.count({ where: { keyHash, createdAt: { gte: since } } });
  if (attempts >= LOGIN_LIMIT) {
    return { ok: false as const, message: "ניסיונות רבים מדי. נסו שוב מאוחר יותר." };
  }

  const user = await db.adminUser.findUnique({ where: { email: normalized } });
  const hash = user?.passwordHash ?? (await timingPad());
  const matches = await bcrypt.compare(password, hash);
  if (!user || !matches) {
    await db.loginAttempt.create({ data: { keyHash } });
    return { ok: false as const, message: "פרטי הכניסה אינם נכונים." };
  }

  await db.loginAttempt.deleteMany({ where: { keyHash } });
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  await db.session.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt },
  });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    expires: expiresAt,
  });
  return { ok: true as const };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  jar.delete(COOKIE);
}

export async function changePassword(userId: string, currentPassword: string, nextPassword: string) {
  const issue = passwordIssues(nextPassword);
  if (issue) return { ok: false as const, message: issue };
  const user = await db.adminUser.findUnique({ where: { id: userId } });
  if (!user) return { ok: false as const, message: "החשבון אינו זמין." };
  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) return { ok: false as const, message: "הסיסמה הנוכחית אינה נכונה." };
  await db.adminUser.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(nextPassword, 12) },
  });
  await db.session.deleteMany({ where: { userId } });
  logEvent("admin_password_changed");
  return { ok: true as const, message: "הסיסמה עודכנה. יש להיכנס מחדש." };
}
