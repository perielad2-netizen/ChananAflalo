import Link from "next/link";
import { jerusalemYear } from "@/lib/format";
import { whatsappHref, type Settings } from "@/lib/settings";

type Item = { href: string; label: string };

export function Footer({ settings, items, channels }: { settings: Settings; items: Item[]; channels: { phone: string; email: string; whatsapp: string; address: string } }) {
  const whatsapp = channels.whatsapp ? whatsappHref(channels.whatsapp) : "";
  return (
    <footer className="bg-navy text-ivory">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-6 px-5 py-8 sm:py-14 lg:grid-cols-4 lg:gap-10">
        <div className="col-span-2 lg:col-span-1">
          <div className="inline-block bg-ivory px-3 py-3 sm:px-4 sm:py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-given-vertical.png" alt={settings.siteName} className="h-24 w-auto sm:h-40" />
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-ivory/80 sm:mt-5 sm:leading-7">{settings.tagline}</p>
        </div>
        <div>
          <h2 className="font-serif text-lg">ניווט</h2>
          <ul className="mt-2 space-y-1 text-sm text-ivory/80 sm:mt-4 sm:space-y-2">
            {items.map((item) => (
              <li key={item.href}>
                <Link className="hover:text-ivory" href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-lg">תחומים</h2>
          <ul className="mt-2 space-y-1 text-sm text-ivory/80 sm:mt-4 sm:space-y-2">
            <li><Link className="hover:text-ivory" href="/בית-ההוראה">בית ההוראה</Link></li>
            <li><Link className="hover:text-ivory" href="/הלכה-ורפואה">הלכה ורפואה</Link></li>
            <li><Link className="hover:text-ivory" href="/בית-הדין">בית הדין</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-lg">יצירת קשר</h2>
          <ul className="mt-2 space-y-1 text-sm text-ivory/80 sm:mt-4 sm:space-y-2">
            {channels.phone ? <li><a href={`tel:${channels.phone}`}>טלפון {channels.phone}</a></li> : null}
            {channels.email ? <li><a href={`mailto:${channels.email}`}>{channels.email}</a></li> : null}
            {whatsapp ? <li><a href={whatsapp}>וואטסאפ</a></li> : null}
            {channels.address ? <li>{channels.address}</li> : null}
            {!channels.phone && !channels.email && !whatsapp && !channels.address ? <li>פרטי ההתקשרות יפורסמו לאחר אישורם.</li> : null}
            {items.some((item) => item.href === "/צור-קשר") ? <li><Link className="text-ivory underline decoration-gold underline-offset-4" href="/צור-קשר">שליחת פנייה</Link></li> : null}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-4 text-xs text-ivory/70 sm:flex-row sm:items-center sm:justify-between sm:py-5">
          <p>© {jerusalemYear()} {settings.siteName}</p>
          <ul className="flex flex-wrap gap-4">
            <li><Link href="/מדיניות-פרטיות">מדיניות פרטיות</Link></li>
            <li><Link href="/תנאי-שימוש">תנאי שימוש</Link></li>
            <li><Link href="/הצהרת-נגישות">הצהרת נגישות</Link></li>
          </ul>
        </div>
        <p className="mx-auto max-w-6xl px-5 pb-4 text-xs leading-5 text-ivory/60 sm:pb-6 sm:leading-6">{settings.footerNote}</p>
      </div>
    </footer>
  );
}
