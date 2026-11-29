import Link from "next/link";
import { BookBanner } from "@/components/site/book-banner";
import { InquiryForm } from "@/components/site/inquiry-form";
import { WhatsAppButton } from "@/components/site/whatsapp";
import { Portrait } from "@/components/site/portrait";
import { SeriesCard, seriesCover, seriesDuration } from "@/components/site/series-card";
import { getHubPages, listChildPages, listPublishedArticles, listPublishedQuestions } from "@/lib/content";
import { listFeaturedSeries, listRecentPublicLessons, mediaByIds } from "@/lib/lessons";
import { formatDate } from "@/lib/format";
import { getSettings, visibleChannels, whatsappHref } from "@/lib/settings";
import { siteUrl } from "@/lib/env";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const letters = ["א׳", "ב׳", "ג׳"];

export default async function HomePage() {
  const settings = await getSettings();
  const showLessons = settings.showLessonsHome && settings.nav.lessons && settings.lessonsVisible;
  const showBooks = settings.showBooksHome && settings.nav.books && settings.booksVisible;
  const [areas, expertise, articles, questions, portrait, featuredSeries, recentLessons] = await Promise.all([
    getHubPages(),
    listChildPages("בית-ההוראה"),
    listPublishedArticles({}),
    listPublishedQuestions({}),
    settings.portraitMediaId ? db.media.findUnique({ where: { id: settings.portraitMediaId } }) : Promise.resolve(null),
    showLessons ? listFeaturedSeries(3) : Promise.resolve([]),
    showLessons ? listRecentPublicLessons(3) : Promise.resolve([]),
  ]);
  const lessonCovers = await mediaByIds(featuredSeries.map((item) => item.coverMediaId));
  const channels = visibleChannels(settings);
  const paragraphs = settings.heroBody.split(/\n\n+/).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: `${settings.siteName} – ${settings.subtitle}`,
    description: settings.seoDescription,
    url: siteUrl(),
    inLanguage: "he",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.25fr_0.75fr] lg:py-20">
        <div>
          <p className="text-sm text-gold-deep">{settings.tagline}</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight text-navy sm:text-5xl">{settings.heroTitle}</h1>
          <div className="mt-6 space-y-4 text-lg leading-8">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/צור-קשר" className="inline-flex h-12 items-center justify-center bg-navy px-5 text-ivory">שליחת פנייה אישית</Link>
            <Link href="#תחומים" className="inline-flex h-12 items-center justify-center border border-navy px-5 text-navy">הכירו את תחומי הפעילות</Link>
          </div>
        </div>
        <Portrait src={portrait ? `/media/${portrait.id}` : null} alt={portrait?.alt} />
      </section>

      <section id="תחומים" className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-serif text-3xl text-navy sm:text-4xl">תחומי הפעילות</h2>
          <p className="mt-4 max-w-2xl leading-8 text-muted">שלושה אפיקים, וכל אחד מהם מוביל לעמוד נפרד שניתן לעדכן מתוך לוח הניהול.</p>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {areas.map((area, index) => (
              <article key={area.id} className="flex h-full flex-col rounded-2xl border border-line bg-ivory p-7 shadow-[0_16px_40px_-28px_rgba(20,38,61,0.45)]">
                <p className="font-serif text-gold-deep">{letters[index] ?? ""}</p>
                <h3 className="mt-4 font-serif text-3xl text-navy">{area.kicker || area.title}</h3>
                <p className="mt-4 flex-1 leading-8">{area.summary}</p>
                <Link href={`/${area.slug}`} className="mt-8 inline-flex items-center gap-2 text-navy">
                  לעמוד התחום
                  <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {showBooks ? (
        <BookBanner
          title={settings.homeBooksTitle}
          intro={settings.homeBooksIntro}
          image={settings.homeBooksMediaId ? `/media/${settings.homeBooksMediaId}` : ""}
        />
      ) : null}

      {expertise.length > 0 ? (
        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-serif text-3xl text-navy">תחומי בירור בבית ההוראה</h2>
          <ul className="mt-8 grid sm:grid-cols-2 sm:gap-x-16">
            {expertise.map((item) => (
              <li key={item.id} className="border-b border-line">
                <Link href={`/${item.slug}`} className="flex items-baseline justify-between gap-4 py-4">
                  <span className="font-serif text-xl text-navy">{item.title}</span>
                  <span className="text-sm text-gold-deep">לעיון</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="border-y border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-2">
          <div>
            <p className="text-sm text-gold-deep">היכרות</p>
            <h2 className="mt-3 font-serif text-3xl text-navy sm:text-4xl">{settings.aboutTitle}</h2>
            <p className="mt-5 text-lg leading-8">{settings.aboutExcerpt}</p>
            <Link href="/אודות" className="mt-6 inline-flex text-navy underline decoration-gold underline-offset-4">אודות הרב</Link>
          </div>
          <p className="border-s-2 border-gold ps-5 leading-8 text-muted">{settings.tagline}</p>
        </div>
      </section>

      {articles.length > 0 ? (
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-serif text-3xl text-navy">מאמרים ושיעורים</h2>
            <Link href="/מאמרים" className="text-sm text-navy underline decoration-gold underline-offset-4">לכל המאמרים</Link>
          </div>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {articles.slice(0, 3).map((article) => (
              <li key={article.id} className="rounded-2xl border border-line bg-paper p-6 shadow-sm">
                <p className="text-sm text-muted">{formatDate(article.publishedAt)}</p>
                <h3 className="mt-3 font-serif text-2xl text-navy"><Link href={`/מאמרים/${article.slug}`}>{article.title}</Link></h3>
                <p className="mt-3 leading-7 text-muted">{article.excerpt}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {showLessons && (featuredSeries.length > 0 || recentLessons.length > 0) ? (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-serif text-3xl text-navy">{settings.homeLessonsTitle}</h2>
              <Link href="/שיעורי-תורה" className="text-sm text-navy underline decoration-gold underline-offset-4">לכל שיעורי התורה</Link>
            </div>
            {settings.homeLessonsIntro ? <p className="mt-4 max-w-2xl leading-8 text-muted">{settings.homeLessonsIntro}</p> : null}
            {featuredSeries.length > 0 ? (
              <ul className="mt-8 grid gap-5 md:grid-cols-3">
                {featuredSeries.map((item) => (
                  <li key={item.id}>
                    <SeriesCard href={`/שיעורי-תורה/${item.slug}`} title={item.title} summary={item.summary} category={item.category?.name ?? ""} count={item.lessons.length} duration={seriesDuration(item.lessons)} image={seriesCover(item.coverMediaId && lessonCovers.get(item.coverMediaId) ? `/media/${item.coverMediaId}` : "", item.lessons[0]?.youtubeId)} />
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {recentLessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link href={`/שיעורי-תורה/${lesson.series.slug}/${lesson.slug}`} className="block py-4 font-serif text-xl text-navy">{lesson.title}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ) : null}

      {questions.length > 0 ? (
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-serif text-3xl text-navy">שאלות ותשובות</h2>
              <Link href="/שאלות-ותשובות" className="text-sm underline decoration-gold underline-offset-4">לכל השאלות</Link>
            </div>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {questions.slice(0, 4).map((question) => (
                <li key={question.id}>
                  <Link href={`/שאלות-ותשובות/${question.slug}`} className="block py-4 font-serif text-xl text-navy">{question.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="bg-paper">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-3xl text-navy sm:text-4xl">{settings.inquiryTitle}</h2>
            <p className="mt-5 text-lg leading-8">{settings.inquiryIntro}</p>
            <p className="mt-4 leading-8">את ההודעה כותבים בטופס ולוחצים על שליחה. אין צורך לפתוח תוכנת דוא״ל.</p>
            <p className="mt-4 text-sm leading-7 text-muted">{settings.footerNote}</p>
            {channels.phone || channels.email ? (
              <ul className="mt-6 space-y-4">
                {channels.phone ? <li><p className="text-sm text-navy">טלפון</p><a className="text-3xl font-semibold text-navy" href={`tel:${channels.phone}`}>{channels.phone}</a></li> : null}
                {channels.email ? <li><p className="text-sm text-navy">דוא״ל</p><a className="break-all text-2xl font-semibold text-navy" href={`mailto:${channels.email}`}>{channels.email}</a></li> : null}
              </ul>
            ) : (
              <p className="mt-6 text-sm text-muted">מספר הטלפון וכתובת הדוא״ל יוצגו כאן לאחר שיוזנו ויופעלו בהגדרות.</p>
            )}
            {channels.whatsapp ? <div className="mt-6"><WhatsAppButton href={whatsappHref(channels.whatsapp, settings.whatsappMessage)} /></div> : null}
          </div>
          <div className="bg-ivory p-6 sm:p-8">
            <InquiryForm topics={settings.inquiryTopics} />
          </div>
        </div>
      </section>
    </>
  );
}
