import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteInquiry, updateInquiry } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { AreaField } from "@/components/admin/fields";
import { db } from "@/lib/db";
import { formatDateTime, INQUIRY_STATUS_LABELS, METHOD_LABELS } from "@/lib/format";

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inquiry = await db.inquiry.findUnique({ where: { id } });
  if (!inquiry) notFound();
  return (
    <main className="max-w-2xl">
      <p className="text-sm"><Link href="/admin/inquiries" className="underline">פניות</Link></p>
      <h1 className="mt-3 font-serif text-4xl text-navy">{inquiry.name}</h1>
      <p className="mt-2 text-sm text-muted">{formatDateTime(inquiry.createdAt)} · {INQUIRY_STATUS_LABELS[inquiry.status]}</p>
      <dl className="mt-6 space-y-3 border border-line bg-white p-5 text-sm leading-7">
        <div><dt className="text-muted">פרטי קשר</dt><dd>{inquiry.contact}</dd></div>
        <div><dt className="text-muted">תחום</dt><dd>{inquiry.topic || "לא צוין"}</dd></div>
        <div><dt className="text-muted">אופן קשר</dt><dd>{METHOD_LABELS[inquiry.preferredMethod]}</dd></div>
        <div><dt className="text-muted">ההודעה</dt><dd className="whitespace-pre-wrap break-words">{inquiry.message || "לא נכתבה הודעה."}</dd></div>
      </dl>
      <div className="mt-6">
        <AdminForm action={updateInquiry}>
          <input type="hidden" name="id" value={inquiry.id} />
          <label className="block">
            <span className="text-sm">סטטוס</span>
            <select name="status" defaultValue={inquiry.status} className="mt-2 h-11 w-full border border-line bg-white px-3">
              <option value="NEW">חדשה</option>
              <option value="IN_PROGRESS">בטיפול</option>
              <option value="CLOSED">נסגרה</option>
            </select>
          </label>
          <AreaField label="הערה פנימית" name="internalNote" defaultValue={inquiry.internalNote} rows={5} />
        </AdminForm>
      </div>
      <form action={deleteInquiry} className="mt-8 space-y-3 border-t border-line pt-6">
        <input type="hidden" name="id" value={inquiry.id} />
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="confirm" value="yes" />אני מאשר/ת מחיקה של הפנייה</label>
        <button className="text-sm text-danger underline">מחיקת הפנייה</button>
      </form>
    </main>
  );
}
