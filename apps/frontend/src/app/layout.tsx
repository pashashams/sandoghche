import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import "./globals.css";
import { SITE_URL } from "@/lib/marketing/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // `default` preserves the app's existing tab title; marketing pages set their
  // own title and inherit the «… | صندوقچه» template.
  title: {
    default: "صندوقچه — خرید و نگهداری طلا",
    template: "%s | صندوقچه",
  },
  description:
    "صندوقچه؛ خرید، فروش و نگهداری طلای آب‌شده با موجودی محاسبه‌شده از دفتر تراکنش.",
  applicationName: "صندوقچه",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffdf8" },
    { media: "(prefers-color-scheme: dark)", color: "#11100e" },
  ],
};

/**
 * No-flash theme init. Runs synchronously while the body is parsed (before any
 * content paints), setting data-theme on <html> from the saved preference, or
 * the system preference on first visit (default light). Keep in sync with the
 * theme contract in globals.css and ThemeToggle.tsx.
 */
const THEME_INIT = `(function(){try{var d=document.documentElement,s=localStorage.getItem('theme');var t=(s==='light'||s==='dark')?s:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');d.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        {children}
      </body>
    </html>
  );
}
