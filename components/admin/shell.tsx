import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { AdminNav } from "@/components/admin/nav";

export function AdminShell({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-navy text-ivory lg:min-h-screen">
        <Link href="/" className="block bg-ivory px-5 py-3" aria-label="לאתר הציבורי">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-given-horizontal.png" alt="" className="mx-auto h-11 w-auto max-w-full object-contain" />
        </Link>
        <div className="px-5 py-4">
          <p className="font-serif text-2xl">ניהול האתר</p>
          <p className="mt-1 text-sm text-ivory/70">{name}</p>
        </div>
        <AdminNav />
        <form action={logoutAction} className="px-5 py-5">
          <button className="text-sm text-ivory/80 underline">יציאה</button>
        </form>
      </aside>
      <div className="px-5 py-8 lg:px-10">{children}</div>
    </div>
  );
}
