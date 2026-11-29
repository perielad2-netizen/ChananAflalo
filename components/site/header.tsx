"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string };

export function Header({ items, siteName, subtitle, showInquiry = true }: { items: Item[]; siteName: string; subtitle: string; showInquiry?: boolean }) {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory shadow-[0_10px_30px_-24px_rgba(20,38,61,0.8)]">
      <div className="h-1 bg-navy" aria-hidden="true">
        <div className="h-full w-24 bg-gold" />
      </div>
      <div className="mx-auto flex min-h-20 max-w-6xl items-center gap-4 px-5 py-2">
        <Link href="/" className="shrink-0" aria-label={`${siteName}, ${subtitle}`}>
          {/* The supplied lockup already contains the name and subtitle. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-given-horizontal.png" alt="" className="block h-14 w-auto sm:h-20" />
        </Link>
        <nav className="ms-auto hidden items-center gap-3 min-[1360px]:flex" aria-label="ניווט ראשי">
          {items.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`text-sm ${active ? "text-navy underline decoration-gold decoration-2 underline-offset-8" : "text-muted hover:text-navy"}`}>
                {item.label}
              </Link>
            );
          })}
          {showInquiry ? (
            <Link href="/צור-קשר" className="focus-gold rounded-full bg-navy px-4 py-2 text-sm text-ivory shadow-sm">
              פנייה לרב
            </Link>
          ) : null}
        </nav>
        <button
          type="button"
          className="ms-auto inline-flex size-11 items-center justify-center rounded-xl border border-line text-navy min-[1360px]:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setMenuPath(pathname)}
        >
          <span className="sr-only">פתיחת תפריט</span>
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </div>
      {open ? (
        <div id="site-menu" className="fixed inset-0 z-50 flex flex-col bg-ivory px-6 py-5 min-[1360px]:hidden">
          <div className="flex items-center justify-between">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-given-horizontal.png" alt="" className="h-16 w-auto" />
            <button ref={closeRef} type="button" className="inline-flex size-11 items-center justify-center border border-line" onClick={() => setMenuPath(null)}>
              <span className="sr-only">סגירת תפריט</span>
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
          </div>
          <nav className="mt-10 flex flex-col gap-2" aria-label="ניווט במסך קטן">
            {items.map((item) => (
              <Link key={item.href} href={item.href} className="border-b border-line py-3 font-serif text-3xl text-navy">
                {item.label}
              </Link>
            ))}
          </nav>
          {showInquiry ? (
            <Link href="/צור-קשר" className="focus-gold mt-auto inline-flex h-12 items-center justify-center bg-navy text-ivory">
              פנייה לרב
            </Link>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
