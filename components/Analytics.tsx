import Script from "next/script";
import { ADSENSE_CLIENT } from "@/lib/adConfig";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";

/**
 * GA4 (required day one — Mediavine/Raptive applications need GA history)
 * plus the AdSense loader. Both are env-gated and load afterInteractive so
 * they never block LCP.
 */
export default function Analytics() {
  return (
    <>
      {GA_ID !== "" && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
          </Script>
        </>
      )}
      {ADSENSE_CLIENT !== "" && (
        <Script
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      )}
    </>
  );
}
