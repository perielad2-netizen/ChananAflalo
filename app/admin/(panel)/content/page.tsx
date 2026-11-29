import { saveHomepage } from "@/app/actions/admin";
import { AdminForm } from "@/components/admin/form";
import { AreaField, TextField } from "@/components/admin/fields";
import { getSettings } from "@/lib/settings";

export default async function ContentAdminPage() {
  const settings = await getSettings();
  return (
    <main className="max-w-3xl">
      <h1 className="font-serif text-4xl text-navy">תוכן האתר</h1>
      <p className="mt-3 leading-8 text-muted">הטקסטים של דף הבית. שמירה מתעדכנת מיד באתר הציבורי.</p>
      <div className="mt-8">
        <AdminForm action={saveHomepage}>
          <TextField label="שם האתר" name="siteName" defaultValue={settings.siteName} />
          <TextField label="כותרת משנה" name="subtitle" defaultValue={settings.subtitle} />
          <TextField label="שורת פתיחה" name="tagline" defaultValue={settings.tagline} />
          <TextField label="כותרת ראשית" name="heroTitle" defaultValue={settings.heroTitle} />
          <AreaField label="טקסט הפתיחה" name="heroBody" defaultValue={settings.heroBody} rows={8} />
          <TextField label="כותרת אודות בדף הבית" name="aboutTitle" defaultValue={settings.aboutTitle} />
          <AreaField label="תקציר אודות" name="aboutExcerpt" defaultValue={settings.aboutExcerpt} rows={4} />
          <TextField label="כותרת הפנייה" name="inquiryTitle" defaultValue={settings.inquiryTitle} />
          <AreaField label="הסבר לפנייה" name="inquiryIntro" defaultValue={settings.inquiryIntro} rows={4} />
          <AreaField label="הערת תחתית" name="footerNote" defaultValue={settings.footerNote} rows={3} />
          <TextField label="כותרת SEO" name="seoTitle" defaultValue={settings.seoTitle} />
          <AreaField label="תיאור SEO" name="seoDescription" defaultValue={settings.seoDescription} rows={3} />
        </AdminForm>
      </div>
    </main>
  );
}
