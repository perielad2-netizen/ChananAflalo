import Link from "next/link";
import { BookArt } from "@/components/site/book-art";

export function BookBanner({ title, intro, image }: { title: string; intro: string; image: string }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-6">
      <Link href="/ספרי-הרב" className="group relative grid overflow-hidden rounded-3xl bg-navy text-ivory shadow-[0_24px_60px_-36px_rgba(20,38,61,0.85)] lg:grid-cols-[minmax(0,1fr)_16rem]">
        <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(184,155,96,0.34),transparent_36%),radial-gradient(circle_at_80%_80%,rgba(66,108,101,0.45),transparent_42%)]" aria-hidden="true" />
        <span className="relative flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12">
          <span className="text-sm text-ivory/75">ספרייה</span>
          <span className="mt-3 block font-serif text-4xl leading-tight sm:text-5xl">{title}</span>
          {intro ? <span className="mt-4 block max-w-xl text-lg leading-8 text-ivory/85">{intro}</span> : null}
          <span className="mt-8 inline-flex h-12 w-fit items-center bg-ivory px-5 text-navy shadow-sm transition group-hover:bg-white">לכל ספרי הרב</span>
        </span>
        <span className="relative flex items-end justify-center px-6 pb-6 sm:items-center sm:pb-0">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-40 w-32 rounded-xl object-cover shadow-[0_18px_40px_rgba(0,0,0,0.35)] sm:h-56 sm:w-40" />
          ) : (
            <BookArt className="h-36 w-auto sm:h-48" />
          )}
        </span>
      </Link>
    </section>
  );
}
