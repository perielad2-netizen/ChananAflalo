import { saveProfile } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { AreaField, TextField } from "@/components/admin/fields";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

export default async function AboutAdminPage() {
  const [sections, media, settings] = await Promise.all([
    db.profileSection.findMany({ orderBy: { sortOrder: "asc" } }),
    db.media.findMany({ orderBy: { createdAt: "desc" } }),
    getSettings(),
  ]);
  return (
    <main className="max-w-3xl">
      <h1 className="font-serif text-4xl text-navy">אודות הרב</h1>
      <p className="mt-3 leading-8 text-muted">מקטע שגופו ריק אינו מוצג באתר. אין למלא השכלה, סמיכה או תפקידים שלא אושרו.</p>
      <div className="mt-6">
        <AdminForm action={saveProfile} multipart>
          <label className="block">
            <span className="text-sm">תצלום קיים</span>
            <select name="portraitMediaId" defaultValue={settings.portraitMediaId ?? ""} className="mt-2 h-11 w-full border border-line bg-white px-3">
              <option value="">ללא תצלום</option>
              {media.map((item) => <option key={item.id} value={item.id}>{item.alt || item.originalName}</option>)}
            </select>
          </label>
          <label className="block text-sm">העלאת תצלום<input name="portrait" type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block" /></label>
          <TextField label="טקסט חלופי לתצלום" name="portraitAlt" defaultValue="הרב חנן אפללו" />
          {sections.map((section) => (
            <fieldset key={section.id} className="space-y-3 border border-line bg-white p-4">
              <TextField label="כותרת מקטע" name={`title_${section.key}`} defaultValue={section.title} />
              <AreaField label="תוכן" name={`body_${section.key}`} defaultValue={section.body} rows={6} />
            </fieldset>
          ))}
        </AdminForm>
      </div>
    </main>
  );
}
