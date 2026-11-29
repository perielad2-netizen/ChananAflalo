import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { WhatsAppFloat } from "@/components/site/whatsapp";
import { logEvent } from "@/lib/env";
import { visibleNav } from "@/lib/nav";
import { getSettings, visibleChannels, whatsappHref } from "@/lib/settings";

export const dynamic = "force-dynamic";

async function loadSettings() {
  try {
    return await getSettings();
  } catch {
    logEvent("site_unavailable");
    return null;
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await loadSettings();
  if (!settings) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <h1 className="font-serif text-4xl text-navy">האתר אינו זמין כרגע</h1>
        <p className="mt-4 leading-8">ניתן לנסות שוב בעוד זמן קצר.</p>
      </main>
    );
  }
  const items = visibleNav(settings.nav).filter((item) => (item.key !== "lessons" || settings.lessonsVisible) && (item.key !== "books" || settings.booksVisible));
  const channels = visibleChannels(settings);
  const whatsapp = channels.whatsapp ? whatsappHref(channels.whatsapp, settings.whatsappMessage) : "";
  return (
    <>
      <a className="skip-link" href="#content">דילוג לתוכן</a>
      <Header items={items} siteName={settings.siteName} subtitle={settings.subtitle} showInquiry={settings.nav.contact} />
      <div id="content">{children}</div>
      <Footer settings={settings} items={items} channels={channels} />
      <WhatsAppFloat href={whatsapp} />
    </>
  );
}
