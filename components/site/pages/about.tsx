import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Portrait } from "@/components/site/portrait";
import { db } from "@/lib/db";
import { renderMarkdown } from "@/lib/markdown";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return { title: settings.aboutTitle, description: settings.aboutExcerpt, alternates: { canonical: "/אודות" } };
}

export default async function AboutPage() {
  const settings = await getSettings();
  if (!settings.nav.about) notFound();
  const [sections, portrait] = await Promise.all([
    db.profileSection.findMany({ orderBy: { sortOrder: "asc" } }),
    settings.portraitMediaId ? db.media.findUnique({ where: { id: settings.portraitMediaId } }) : Promise.resolve(null),
  ]);
  const visible = sections.filter((section) => section.body.trim().length > 0);

  return (
    <article className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[0.8fr_1.2fr]">
      <Portrait src={portrait ? `/media/${portrait.id}` : null} alt={portrait?.alt || settings.siteName} />
      <div>
        <p className="text-sm text-gold-deep">אודות</p>
        <h1 className="mt-3 font-serif text-4xl text-navy sm:text-5xl">{settings.aboutTitle}</h1>
        {visible.length === 0 ? <p className="mt-6 leading-8">הפרטים יעודכנו לאחר אישור הרב.</p> : null}
        {visible.map((section) => (
          <section key={section.id} className="mt-10">
            <h2 className="font-serif text-2xl text-navy">{section.title}</h2>
            <div className="prose-site mt-4" dangerouslySetInnerHTML={{ __html: renderMarkdown(section.body) }} />
          </section>
        ))}
      </div>
    </article>
  );
}
