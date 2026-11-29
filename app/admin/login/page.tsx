import { Emblem } from "@/components/site/emblem";
import { LoginForm } from "@/components/admin/login-form";
import { getCurrentAdmin } from "@/lib/auth";
import { safeAdminPath } from "@/lib/security";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; changed?: string }> }) {
  const admin = await getCurrentAdmin();
  const query = await searchParams;
  if (admin) redirect(safeAdminPath(query.next));
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
      <Emblem className="size-16" />
      <h1 className="mt-6 font-serif text-4xl text-navy">כניסת מנהל</h1>
      <p className="mt-3 text-sm leading-7 text-muted">הכניסה מיועדת למנהל האתר בלבד. אין הרשמה ציבורית.</p>
      <LoginForm nextPath={safeAdminPath(query.next)} changed={query.changed === "1"} />
    </main>
  );
}
