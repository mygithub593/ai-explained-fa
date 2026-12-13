import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { SITE_URL } from "@/lib/site-url";
import { GA_ID, isAnalyticsEnabled } from "@/lib/analytics";
import "./globals.css";

const vazirmatn = localFont({
  src: "./fonts/Vazirmatn-Variable.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "یادگیری هوش مصنوعی لایه به لایه",
    template: "%s | یادگیری هوش مصنوعی لایه به لایه",
  },
  description:
    "راهنمایی تعاملی و بصری برای درک هوش مصنوعی مدرن از پایه‌ترین اصول. شبکه‌های عصبی، ترنسفورمرها و هوش مصنوعی امروز را با آزمایش عملی یاد بگیرید.",
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "یادگیری هوش مصنوعی لایه به لایه",
    title: "یادگیری هوش مصنوعی لایه به لایه",
    description:
      "راهنمایی تعاملی و بصری برای درک هوش مصنوعی مدرن از پایه‌ترین اصول.",
    images: ["/og/site.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "یادگیری هوش مصنوعی لایه به لایه",
    description:
      "راهنمایی تعاملی و بصری برای درک هوش مصنوعی مدرن از پایه‌ترین اصول.",
    images: ["/og/site.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className={`${vazirmatn.className} ${vazirmatn.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {/* Load at the top of the page. Otherwise the browser restores the old
            scroll position on reload, and because widgets stream in and grow
            the page afterwards, that restore drifts down onto a widget. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{history.scrollRestoration='manual'}catch(e){}`,
          }}
        />
        <SiteHeader />
        {children}
        <Analytics />
      </body>
      {isAnalyticsEnabled() && (
        <GoogleAnalytics
          gaId={GA_ID}
          debugMode={process.env.NEXT_PUBLIC_VERCEL_ENV === "preview"}
        />
      )}
    </html>
  );
}
