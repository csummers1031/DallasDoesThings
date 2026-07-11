import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Analytics from "@/components/Analytics";
import MobileAnchorAd from "@/components/ads/MobileAnchorAd";
import { adConfig, ADSENSE_CLIENT, ADSENSE_SLOTS } from "@/lib/adConfig";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — What To Do in DFW This Weekend`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className={adConfig.zoneDEnabled ? "pb-16 md:pb-0" : undefined}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-neon-teal focus:px-3 focus:py-2 focus:text-surface"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        {adConfig.zoneDEnabled && (
          <MobileAnchorAd client={ADSENSE_CLIENT} slot={ADSENSE_SLOTS.D} />
        )}
        <Analytics />
      </body>
    </html>
  );
}
