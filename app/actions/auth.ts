"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { login, logout } from "@/lib/auth";
import { requireEnv } from "@/lib/env";
import { clientAddress, hashWithSalt, safeAdminPath, sameOrigin } from "@/lib/security";

export async function loginAction(_previous: { message: string }, formData: FormData) {
  const headerList = await headers();
  if (!sameOrigin(headerList.get("origin"), headerList.get("host"))) {
    return { message: "הכניסה נדחתה." };
  }
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const nextPath = safeAdminPath(String(formData.get("next") ?? "/admin"));
  try {
    const env = requireEnv();
    const ipHash = hashWithSalt(env.RATE_LIMIT_SALT, clientAddress(headerList));
    const result = await login(email, password, ipHash);
    if (!result.ok) return { message: result.message };
  } catch {
    return { message: "הכניסה אינה זמינה כרגע." };
  }
  redirect(nextPath);
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}
