import { saveSettings, updatePassword } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { AreaField, CheckField, TextField } from "@/components/admin/fields";
import { NAV_KEYS, PUBLIC_NAV } from "@/lib/nav";
import { getSettings } from "@/lib/settings";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <main className="grid max-w-5xl gap-10 xl:grid-cols-2">
      <section>
        <h1 className="font-serif text-4xl text-navy">הגדרות האתר</h1>
        <p className="mt-3 leading-8 text-muted">טלפון, דוא״ל ווואטסאפ מוצגים רק אם הם מוזנים וגם מסומנים להצגה.</p>
        <div className="mt-6">
          <AdminForm action={saveSettings}>
            <TextField label="טלפון" name="phone" defaultValue={settings.phone} />
            <CheckField label="הצגת הטלפון באתר" name="showPhone" defaultChecked={settings.showPhone} />
            <TextField label="דוא״ל" name="email" defaultValue={settings.email} />
            <CheckField label="הצגת הדוא״ל באתר" name="showEmail" defaultChecked={settings.showEmail} />
            <TextField label="וואטסאפ" name="whatsapp" defaultValue={settings.whatsapp} />
            <CheckField label="הצגת כפתור וואטסאפ" name="showWhatsapp" defaultChecked={settings.showWhatsapp} />
            <AreaField label="הודעת פתיחה בוואטסאפ" name="whatsappMessage" defaultValue={settings.whatsappMessage} rows={3} />
            <TextField label="כתובת" name="address" defaultValue={settings.address} />
            <AreaField label="תחומי פנייה, שורה לכל תחום" name="inquiryTopics" defaultValue={settings.inquiryTopics.join("\n")} rows={6} />
            <fieldset className="space-y-1">
              <legend className="text-sm text-navy">הצגת פריטי ניווט</legend>
              {PUBLIC_NAV.filter((item) => NAV_KEYS.includes(item.key)).map((item) => (
                <CheckField key={item.key} label={item.label} name={`nav_${item.key}`} defaultChecked={settings.nav[item.key]} />
              ))}
            </fieldset>
            <CheckField label="לאפשר למנועי חיפוש לאנדקס את האתר" name="allowIndexing" defaultChecked={settings.allowIndexing} />
            <TextField label="שמירת פניות בימים" name="retentionDays" defaultValue={String(settings.retentionDays)} />
          </AdminForm>
        </div>
      </section>
      <section>
        <h2 className="font-serif text-3xl text-navy">החלפת סיסמה</h2>
        <p className="mt-3 text-sm leading-7 text-muted">לאחר השמירה יש להיכנס מחדש. הסיסמה צריכה לכלול 12 תווים, אות ומספר.</p>
        <div className="mt-6">
          <AdminForm action={updatePassword} submitLabel="עדכון סיסמה">
            <TextField label="סיסמה נוכחית" name="current" type="password" />
            <TextField label="סיסמה חדשה" name="next" type="password" />
          </AdminForm>
        </div>
      </section>
    </main>
  );
}
