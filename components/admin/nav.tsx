"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_NAV } from "@/lib/nav";

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-col lg:px-3" aria-label="ניהול">
      {ADMIN_NAV.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`inline-flex h-11 shrink-0 items-center rounded-xl px-3 text-sm ${active ? "bg-white/10 text-ivory" : "text-ivory/75 hover:bg-white/5 hover:text-ivory"}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
