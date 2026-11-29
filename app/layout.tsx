import type { Metadata } from "next";
import localFont from "next/font/local";
import { getSettings } from "@/lib/settings";
import { robotsFor } from "@/lib/security";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const heebo = localFont({
  src: "../assets/fonts/Heebo.ttf",
  variable: "--font-heebo",
  display: "swap",
  weight: "100 900",
});

const frank = localFont({
  src: "../assets/fonts/FrankRuhlLibre.ttf",
  variable: "--font-frank",
  display: "swap",
  weight: "300 900",
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await getSettings();
    return {
      metadataBase: new URL(siteUrl()),
      title: { default: settings.seoTitle, template: `%s · ${settings.siteName}` },
      description: settings.seoDescription,
      applicationName: settings.siteName,
      robots: robotsFor(settings.allowIndexing),
      openGraph: {
        type: "website",
        locale: "he_IL",
        siteName: settings.siteName,
        title: settings.seoTitle,
        description: settings.seoDescription,
        images: ["/brand/og.png"],
      },
      alternates: { canonical: "/" },
    };
  } catch {
    return { title: "הרב חנן אפללו", robots: { index: false, follow: false } };
  }
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} ${frank.variable}`}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
