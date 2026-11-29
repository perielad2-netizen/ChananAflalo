import Link from "next/link";
import type { Page } from "@prisma/client";
import { pageTopics } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";
import { LEGAL_REVIEW } from "@/lib/copy";

export function ContentView({
  page,
  childrenPages,
  crumbs,
}: {
  page: Page;
  childrenPages: Page[];
  crumbs: { href: string; label: string }[];
}) {
  const topics = pageTopics(page.topics);
  const accent = page.section === "refuah" ? "text-teal" : "text-gold-deep";
  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      <nav aria-label="פירורי לחם">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
          {crumbs.map((crumb, index) => (
            <li key={crumb.href} className="flex items-center gap-2">
              {index > 0 ? (
                <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                  <path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              ) : null}
              {index === crumbs.length - 1 ? (
                <span aria-current="page">{crumb.label}</span>
              ) : (
                <Link href={crumb.href} className="hover:text-navy">{crumb.label}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      {page.kicker ? <p className={`mt-8 text-sm ${accent}`}>{page.kicker}</p> : null}
      <h1 className="mt-3 font-serif text-4xl leading-tight text-navy sm:text-5xl">{page.title}</h1>
      {page.summary ? <p className="mt-6 text-lg leading-8 text-muted">{page.summary}</p> : null}
      {page.reviewPending ? (
        <p className="mt-6 border border-gold/50 bg-paper px-4 py-3 text-sm leading-7">{LEGAL_REVIEW}</p>
      ) : null}
      {page.disclaimer ? (
        <p className="mt-6 border-s-2 border-teal bg-teal-soft px-4 py-3 text-sm leading-7 text-navy">{page.disclaimer}</p>
      ) : null}
      <div className="prose-site mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(page.body) }} />
      {topics.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-serif text-2xl text-navy">נושאים לבירור</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {topics.map((topic) => (
              <li key={topic} className="py-3">{topic}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {childrenPages.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-serif text-2xl text-navy">בתוך התחום</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {childrenPages.map((child) => (
              <li key={child.id}>
                <Link href={`/${child.slug}`} className="flex items-baseline justify-between gap-4 py-4">
                  <span className="font-serif text-xl text-navy">{child.title}</span>
                  <span className="text-sm text-gold-deep">לעמוד</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {page.section === "din" ? (
        <p className="mt-10">
          <Link href="/צור-קשר" className="inline-flex h-12 items-center bg-navy px-5 text-ivory">בירור בנוגע לפנייה לבית הדין</Link>
        </p>
      ) : (
        <p className="mt-10">
          <Link href="/צור-קשר" className="text-navy underline decoration-gold underline-offset-4">שליחת פנייה אישית</Link>
        </p>
      )}
    </article>
  );
}
