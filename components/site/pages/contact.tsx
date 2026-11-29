import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/site/inquiry-form";
import { WhatsAppButton } from "@/components/site/whatsapp";
import { getSettings, visibleChannels, whatsappHref } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return { title: "פנייה לרב", description: settings.inquiryIntro, alternates: { canonical: "/צור-קשר" } };
}

export default async function ContactPage() {
  const settings = await getSettings();
  if (!settings.nav.contact) notFound();
  const channels = visibleChannels(settings);
  const whatsapp = channels.whatsapp ? whatsappHref(channels.whatsapp, settings.whatsappMessage) : "";

  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="text-sm text-gold-deep">פנייה</p>
        <h1 className="mt-3 font-serif text-4xl text-navy sm:text-5xl">{settings.inquiryTitle}</h1>
        <p className="mt-5 text-lg leading-8">{settings.inquiryIntro}</p>
        <p className="mt-4 leading-8">את ההודעה כותבים בטופס ולוחצים על שליחה. אין צורך לפתוח תוכנת דוא״ל.</p>
        <p className="mt-4 text-sm leading-7 text-muted">{settings.footerNote}</p>
        <ul className="mt-8 space-y-5">
          {channels.phone ? <li><p className="text-sm text-navy">טלפון</p><a className="text-3xl font-semibold text-navy" href={`tel:${channels.phone}`}>{channels.phone}</a></li> : null}
          {channels.email ? <li><p className="text-sm text-navy">דוא״ל</p><a className="break-all text-2xl font-semibold text-navy" href={`mailto:${channels.email}`}>{channels.email}</a></li> : null}
          {channels.address ? <li className="text-sm leading-7">{channels.address}</li> : null}
          {!channels.phone && !channels.email && !whatsapp ? <li className="text-sm">ערוצי הטלפון, הדוא״ל והוואטסאפ יופעלו רק לאחר שיוזנו פרטים מאושרים.</li> : null}
        </ul>
        {whatsapp ? <div className="mt-6"><WhatsAppButton href={whatsapp} /></div> : null}
      </div>
      <div className="border border-line bg-paper p-6 sm:p-8">
        <InquiryForm topics={settings.inquiryTopics} />
      </div>
    </main>
  );
}
