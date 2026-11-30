import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, Montserrat, Noto_Sans_Kannada } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { CookieBanner } from "@/components/cookie-banner";
import { Footer } from "@/components/footer";
import { MobileActionBar, SiteHeader, UtilityBar } from "@/components/site-header";
import { UtmTracker } from "@/components/utm-tracker";
import { site } from "@/lib/site";
import "./globals.css";
import "./preview-base.css";
import "./preview-overrides.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  style: ["normal"],
  variable: "--font-montserrat",
  preload: true,
  display: "swap",
});

const montserratItalic = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  style: ["italic"],
  variable: "--font-montserrat-italic",
  preload: false,
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  preload: true,
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["italic"],
  variable: "--font-instrument",
  preload: true,
  display: "swap",
});

const notoSansKannada = Noto_Sans_Kannada({
  subsets: ["kannada", "latin"],
  weight: "600",
  variable: "--font-kannada",
  preload: false,
  display: "swap",
});

const indexable = process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  metadataBase: new URL("https://optracare.com"),
  manifest: "/manifest.json",
  robots: indexable
    ? { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 }
    : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "OptraCare Ortho Sports Clinic",
    images: [{ url: "/images/og-default.png", width: 1200, height: 630, alt: "OptraCare Ortho Sports Clinic, Koramangala" }],
  },
  twitter: { card: "summary_large_image", images: ["/images/og-default.png"] },
  title: {
    default: "Physiotherapy in Koramangala, Bengaluru | OptraCare",
    template: "%s | OptraCare",
  },
  description:
    "Spine, joint and sports physiotherapy in Koramangala, Bengaluru. One-to-one sessions, same-day appointments and no referral needed.",
  icons: {
    icon: "/brand/favicon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F4F7FB",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body
        className={`${montserrat.variable} ${montserratItalic.variable} ${inter.variable} ${instrumentSerif.variable} ${notoSansKannada.variable}`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
              "@type": ["MedicalClinic", "Physiotherapy"],
              "@id": `https://${site.domain}/#clinic`,
              name: site.name,
              alternateName: site.shortName,
              description: site.description,
              url: `https://${site.domain}/`,
              telephone: site.contact.phoneE164,
              address: {
                "@type": "PostalAddress",
                streetAddress: `${site.address.line1}, ${site.address.landmark}`,
                addressLocality: site.address.city,
                addressRegion: "Karnataka",
                postalCode: site.address.postalCode,
                addressCountry: "IN",
              },
              openingHoursSpecification: site.hours
                .filter((day) => !day.closed)
                .map((day) => ({
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: day.day,
                  opens: day.opens,
                  closes: day.closes,
                })),
              hasMap: site.maps.googleBusinessUrl,
              sameAs: [site.social.instagramUrl, site.maps.googleBusinessUrl],
              medicalSpecialty: "Physiotherapy",
                },
                {
                  "@type": "WebSite",
                  "@id": `https://${site.domain}/#website`,
                  url: `https://${site.domain}/`,
                  name: site.name,
                  publisher: { "@id": `https://${site.domain}/#organization` },
                },
                {
                  "@type": "Organization",
                  "@id": `https://${site.domain}/#organization`,
                  url: `https://${site.domain}/`,
                  name: site.name,
                  logo: `https://${site.domain}/brand/optracare-logo-colour.svg`,
                  sameAs: [site.social.instagramUrl, site.maps.googleBusinessUrl],
                },
              ],
            }),
          }}
        />
        <div className="progress" id="progress" aria-hidden="true" />
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)};gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});` }} />
        <UtilityBar />
        <SiteHeader />
        {children}
        <Footer />
        <div className="pnote" id="pnote" hidden><button type="button" id="pnote-x">Hide</button></div>
        <MobileActionBar />
        <Analytics />
        <CookieBanner />
        <UtmTracker />
        {process.env.VERCEL ? <SpeedInsights /> : null}
      </body>
    </html>
  );
}
