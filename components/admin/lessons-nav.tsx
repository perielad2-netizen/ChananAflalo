"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin/lessons", label: "כל סדרות השיעורים" },
  { href: "/admin/lessons/new", label: "סדרת שיעורים חדשה" },
  { href: "/admin/lessons/categories", label: "ניהול קטגוריות" },
  { href: "/admin/lessons/settings", label: "הגדרות עמוד השיעורים" },
];

export function LessonsNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-8 flex gap-2 overflow-x-auto border-b border-line pb-3" aria-label="שיעורי תורה">
      {LINKS.map((item) => {
        const active = item.href === "/admin/lessons" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`inline-flex h-10 shrink-0 items-center px-3 text-sm ${active ? "bg-navy text-ivory" : "border border-line bg-white text-navy"}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
