import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { APP_STORE_ID, SITE_URL } from "@/lib/site";
import "./globals.css";

const fredoka = localFont({
  src: "./fonts/Fredoka-Bold.ttf",
  weight: "700",
  display: "swap",
  variable: "--font-fredoka",
});

const description =
  "Kumusta is an iPhone app for learning the Tagalog people actually speak in Manila. Short listening and speaking lessons, words that stick, and live conversations with Tuko, your Tagalog buddy.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Kumusta: learn everyday spoken Tagalog with Tuko", template: "%s · Kumusta" },
  description,
  applicationName: "Kumusta",
  icons: { icon: "/icon.png", apple: "/icon.png" },
  itunes: { appId: APP_STORE_ID },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Kumusta",
    title: "Kumusta: learn everyday spoken Tagalog",
    description: "Short lessons, words that stick, and real conversations with Tuko, your Tagalog buddy.",
    url: "/",
    images: [{ url: "/assets/og.png", width: 1200, height: 630, alt: "Kumusta: learn Tagalog the fun way" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#fbf4e6" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fredoka.variable} suppressHydrationWarning>
      <head>
        {/* Lets CSS hide scroll-reveal content only when JavaScript runs. */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
