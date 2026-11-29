import { deleteMedia, updateMediaAlt, uploadMedia } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { TextField } from "@/components/admin/fields";
import { db } from "@/lib/db";

export default async function MediaPage() {
  const media = await db.media.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <main>
      <h1 className="font-serif text-4xl text-navy">תמונות ומדיה</h1>
      <p className="mt-3 text-sm leading-7 text-muted">JPEG‏, PNG או WebP עד 5MB. הקבצים נשמרים כ־WebP.</p>
      <div className="mt-6 max-w-md">
        <AdminForm action={uploadMedia} multipart submitLabel="העלאה">
          <label className="block text-sm">קובץ<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="mt-2 block" /></label>
          <TextField label="טקסט חלופי" name="alt" />
        </AdminForm>
      </div>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {media.map((item) => (
          <li key={item.id} className="border border-line bg-white p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/media/${item.id}`} alt={item.alt || ""} className="aspect-[4/3] w-full object-cover" />
            <div className="mt-3">
              <AdminForm action={updateMediaAlt} submitLabel="שמירת חלופה">
                <input type="hidden" name="id" value={item.id} />
                <TextField label="טקסט חלופי" name="alt" defaultValue={item.alt} />
              </AdminForm>
            </div>
            <form action={deleteMedia} className="mt-3">
              <input type="hidden" name="id" value={item.id} />
              <button className="text-sm text-danger underline">מחיקה</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
