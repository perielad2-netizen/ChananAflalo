import Link from "next/link";

export default function SiteNotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24">
      <p className="text-sm text-gold-deep">404</p>
      <h1 className="mt-3 font-serif text-4xl text-navy">העמוד אינו נמצא</h1>
      <p className="mt-4 leading-8">ייתכן שהעמוד הוסר, שהוא טיוטה, או שהכתובת אינה מדויקת.</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center bg-navy px-5 text-ivory">חזרה לדף הבית</Link>
    </main>
  );
}
