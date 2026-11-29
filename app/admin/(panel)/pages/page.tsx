import Link from "next/link";
import { db } from "@/lib/db";

const sections: Record<string, string> = {
  horaah: "בית ההוראה",
  refuah: "הלכה ורפואה",
  din: "בית הדין",
  legal: "עמודים משפטיים",
  general: "כללי",
};

export default async function PagesAdmin() {
  const pages = await db.page.findMany({ orderBy: [{ section: "asc" }, { sortOrder: "asc" }] });
  return (
    <main>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl text-navy">תחומי פעילות</h1>
        <Link href="/admin/pages/new" className="inline-flex h-11 items-center bg-navy px-4 text-sm text-ivory">עמוד חדש</Link>
      </div>
      <ul className="mt-8 divide-y divide-line border-y border-line bg-white">
        {pages.map((page) => (
          <li key={page.id} className="flex items-center justify-between gap-4 px-4 py-4">
            <div>
              <p className="text-xs text-muted">{sections[page.section] ?? page.section}{page.published ? "" : " · טיוטה"}</p>
              <p className="font-serif text-xl text-navy">{page.title}</p>
            </div>
            <Link href={`/admin/pages/${page.id}`} className="text-sm underline">עריכה</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
