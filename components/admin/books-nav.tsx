"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin/books", label: "כל הספרים" },
  { href: "/admin/books/new", label: "ספר חדש" },
  { href: "/admin/books/settings", label: "הגדרות העמוד" },
];

export function BooksNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-8 flex gap-2 overflow-x-auto border-b border-line pb-3" aria-label="ספרי הרב">
      {LINKS.map((item) => {
        const active = item.href === "/admin/books" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`inline-flex h-10 shrink-0 items-center px-3 text-sm ${active ? "bg-navy text-ivory" : "border border-line bg-white text-navy"}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
