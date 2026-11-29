import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime, INQUIRY_STATUS_LABELS } from "@/lib/format";

export default async function InquiriesPage() {
  const inquiries = await db.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <main>
      <h1 className="font-serif text-4xl text-navy">פניות</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">המידע חסוי ואינו גלוי באתר הציבורי. אין לשלוח את תוכן הפנייה בדוא״ל, בוואטסאפ או לכלי מעקב.</p>
      {inquiries.length === 0 ? <p className="mt-8 border border-line bg-white px-4 py-6">אין פניות.</p> : null}
      <ul className="mt-6 divide-y divide-line border-y border-line bg-white">
        {inquiries.map((inquiry) => (
          <li key={inquiry.id}>
            <Link href={`/admin/inquiries/${inquiry.id}`} className="grid gap-1 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <span>
                <span className="block font-serif text-xl">{inquiry.name}</span>
                <span className="text-sm text-muted">{inquiry.topic || "ללא תחום"} · {formatDateTime(inquiry.createdAt)}</span>
              </span>
              <span className="text-sm">{INQUIRY_STATUS_LABELS[inquiry.status]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
