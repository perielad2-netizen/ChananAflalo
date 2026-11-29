import Link from "next/link";
import { jerusalemYear } from "@/lib/format";
import { whatsappHref, type Settings } from "@/lib/settings";

type Item = { href: string; label: string };

export function Footer({ settings, items, channels }: { settings: Settings; items: Item[]; channels: { phone: string; email: string; whatsapp: string; address: string } }) {
  const whatsapp = channels.whatsapp ? whatsappHref(channels.whatsapp, settings.whatsappMessage) : "";
  const areas = [
    ["/בית-ההוראה", "בית ההוראה"],
    ["/הלכה-ורפואה", "הלכה ורפואה"],
    ["/בית-הדין", "בית הדין"],
  ] as const;
  return (
    <footer className="bg-navy text-ivory">
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-5 sm:py-12">
        <div className="flex items-center gap-3 sm:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-given-vertical.png" alt={settings.siteName} className="h-12 w-auto rounded-xl bg-ivory p-1 shadow-sm sm:h-28 sm:rounded-2xl sm:p-2" />
          <p className="line-clamp-2 text-xs leading-5 text-ivory/80 sm:mt-4 sm:line-clamp-none sm:max-w-xs sm:text-sm sm:leading-7">{settings.tagline}</p>
        </div>
        <nav className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ivory/80 sm:hidden" aria-label="ניווט תחתון">
          {items.map((item) => <Link key={item.href} className="hover:text-ivory" href={item.href}>{item.label}</Link>)}
          {areas.map(([href, label]) => <Link key={href} className="hover:text-ivory" href={href}>{label}</Link>)}
        </nav>
        <div className="mt-8 hidden gap-8 text-sm text-ivory/80 sm:grid sm:grid-cols-3">
          <div>
            <h2 className="font-serif text-lg text-ivory">ניווט</h2>
            <ul className="mt-3 space-y-2">
              {items.map((item) => (
                <li key={item.href}><Link className="hover:text-ivory" href={item.href}>{item.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-lg text-ivory">תחומים</h2>
            <ul className="mt-3 space-y-2">
              {areas.map(([href, label]) => (
                <li key={href}><Link className="hover:text-ivory" href={href}>{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-lg text-ivory">יצירת קשר</h2>
            <ul className="mt-3 space-y-2">
              {channels.phone ? <li><a className="text-base font-semibold text-ivory" href={`tel:${channels.phone}`}>טלפון {channels.phone}</a></li> : null}
              {channels.email ? <li><a className="text-base font-semibold text-ivory" href={`mailto:${channels.email}`}>{channels.email}</a></li> : null}
              {whatsapp ? <li><a href={whatsapp}>וואטסאפ</a></li> : null}
              {channels.address ? <li>{channels.address}</li> : null}
              {!channels.phone && !channels.email && !whatsapp && !channels.address ? <li>פרטי ההתקשרות יפורסמו לאחר אישורם.</li> : null}
              {items.some((item) => item.href === "/צור-קשר") ? <li><Link className="text-ivory underline decoration-gold underline-offset-4" href="/צור-קשר">שליחת פנייה</Link></li> : null}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 text-[11px] leading-4 text-ivory/70 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4 sm:text-xs">
          <p>© {jerusalemYear()} {settings.siteName}</p>
          <ul className="flex flex-wrap gap-3">
            <li><Link href="/מדיניות-פרטיות">מדיניות פרטיות</Link></li>
            <li><Link href="/תנאי-שימוש">תנאי שימוש</Link></li>
            <li><Link href="/הצהרת-נגישות">הצהרת נגישות</Link></li>
          </ul>
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-3 text-[11px] leading-4 text-ivory/60 sm:px-5 sm:pb-5 sm:text-xs sm:leading-6">{settings.footerNote}</p>
      </div>
    </footer>
  );
}
