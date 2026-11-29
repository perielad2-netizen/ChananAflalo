import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-6 py-24">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-given-horizontal.png" alt="הרב חנן אפללו" className="h-24 w-auto" />
      <p className="mt-8 text-sm text-gold-deep">404</p>
      <h1 className="mt-3 font-serif text-4xl text-navy">העמוד אינו נמצא</h1>
      <p className="mt-4 leading-8">ייתכן שהעמוד הוסר, שהוא טיוטה, או שהכתובת אינה מדויקת.</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center justify-center bg-navy px-5 text-ivory">חזרה לדף הבית</Link>
    </main>
  );
}
