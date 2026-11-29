import { saveBookSettings } from "@/app/actions/books";
import { BooksNav } from "@/components/admin/books-nav";
import { AdminForm } from "@/components/admin/form";
import { AreaField, CheckField, TextField } from "@/components/admin/fields";
import { ImagePicker } from "@/components/admin/image-picker";
import { getSettings } from "@/lib/settings";

export default async function BookSettingsPage() {
  const settings = await getSettings();
  return (
    <main>
      <BooksNav />
      <h1 className="font-serif text-4xl text-navy">הגדרות הספרים</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">מכאן מעדכנים את הבאנר בדף הבית, את טקסט עמוד הספרים ואת מספר הטלפון להזמנה.</p>
      <div className="mt-8 max-w-3xl">
        <AdminForm action={saveBookSettings} multipart submitLabel="שמירת ההגדרות">
          <TextField label="כותרת הבאנר בדף הבית" name="homeBooksTitle" defaultValue={settings.homeBooksTitle} />
          <AreaField label="טקסט הבאנר" name="homeBooksIntro" defaultValue={settings.homeBooksIntro} rows={3} />
          <ImagePicker name="banner" label="תמונת הבאנר" />
          {settings.homeBooksMediaId ? <CheckField label="הסרת התמונה וחזרה לאיור הספרים" name="clearBanner" /> : null}
          <TextField label="כותרת עמוד הספרים" name="booksTitle" defaultValue={settings.booksTitle} />
          <AreaField label="מבוא לעמוד הספרים" name="booksIntro" defaultValue={settings.booksIntro} rows={4} />
          <TextField label="טלפון להזמנה" name="booksOrderPhone" defaultValue={settings.booksOrderPhone} />
          <TextField label="כותרת למנועי חיפוש" name="booksSeoTitle" defaultValue={settings.booksSeoTitle} />
          <AreaField label="תיאור למנועי חיפוש" name="booksSeoDescription" defaultValue={settings.booksSeoDescription} rows={3} />
          <CheckField label="הצגת עמוד הספרים" name="booksVisible" defaultChecked={settings.booksVisible} />
          <CheckField label="הצגת הבאנר בדף הבית" name="showBooksHome" defaultChecked={settings.showBooksHome} />
        </AdminForm>
      </div>
    </main>
  );
}
