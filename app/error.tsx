"use client";

import Link from "next/link";

export default function ErrorPage() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24">
      <h1 className="font-serif text-4xl text-navy">אירעה תקלה</h1>
      <p className="mt-4 leading-8">לא ניתן להציג את העמוד כרגע. ניתן לחזור לדף הבית ולנסות שוב.</p>
      <Link href="/" className="mt-8 inline-flex h-11 items-center bg-navy px-5 text-ivory">חזרה לדף הבית</Link>
    </main>
  );
}
