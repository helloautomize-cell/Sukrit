import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, Montserrat, Noto_Sans_Kannada } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { CookieBanner } from "@/components/cookie-banner";
import { Footer } from "@/components/footer";
import { MobileActionBar, SiteHeader, UtilityBar } from "@/components/site-header";
import { UtmTracker } from "@/components/utm-tracker";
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

const gtmId = "GTM-NLTCRVT";

const indexable =
  process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const metadata: Metadata = {
  metadataBase: new URL("https://optracare.com"),
  manifest: "/manifest.json",
  robots: indexable
    ? {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      }
    : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "OptraCare Ortho Sports Clinic",
    images: [
      {
        url: "/images/og-default.png",
        width: 1200,
        height: 630,
        alt: "OptraCare Ortho Sports Clinic, Koramangala",
      },
    ],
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
    <html lang="en-IN" data-scroll-behavior="smooth">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)};gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});try{var c=JSON.parse(localStorage.getItem('optracare-consent')||'{}');if(c.analytics){gtag('consent','update',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted'})}}catch(e){}`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});function load(){var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}if(d.readyState==='complete')load();else w.addEventListener('load',load);})(window,document,'script','dataLayer','${gtmId}');`,
          }}
        />
      </head>
      <body
        className={`${montserrat.variable} ${montserratItalic.variable} ${inter.variable} ${instrumentSerif.variable} ${notoSansKannada.variable}`}
      >
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        <link rel="describedby" href="/llms.txt" />
        <div className="progress" id="progress" aria-hidden="true" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if(window.__igReel)return;window.__igReel=1;var REEL=/instagram\\.com\\/(?:[\\w.-]+\\/)?(?:reel|p)\\/([A-Za-z0-9_-]+)/;var cur=null;function restore(){if(!cur)return;cur.p.replaceWith(cur.t);try{cur.t.focus({preventScroll:true})}catch(_){}cur=null;}document.addEventListener("click",function(e){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var t=e.target;if(!(t instanceof Element))return;if(t.closest(".ig-play-x")){e.preventDefault();restore();return;}var a=t.closest("a.ig-c");if(!(a instanceof HTMLAnchorElement))return;var m=a.href.match(REEL);if(!m)return;e.preventDefault();restore();var s=a.querySelector("span");var title=s&&s.textContent?s.textContent.trim():"";if(!title)title="OptraCare on Instagram";var p=document.createElement("div");p.className="ig-c ig-play";var f=document.createElement("iframe");f.src="https://www.instagram.com/reel/"+m[1]+"/embed/";f.title=title;f.allow="autoplay; encrypted-media; picture-in-picture; clipboard-write";f.allowFullscreen=true;f.setAttribute("scrolling","no");var x=document.createElement("button");x.type="button";x.className="ig-play-x";x.setAttribute("aria-label","Close video: "+title);x.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';p.append(f,x);a.replaceWith(p);cur={t:a,p:p};(window.dataLayer=window.dataLayer||[]).push({event:"reel_play",reel_id:m[1]});});document.addEventListener("keydown",function(e){if(e.key==="Escape")restore();});})();`,
          }}
        />
        <UtilityBar />
        <SiteHeader />
        {children}
        <Footer />
        <div className="pnote" id="pnote" hidden>
          <button type="button" id="pnote-x">
            Hide
          </button>
        </div>
        <MobileActionBar />
        <Analytics />
        <CookieBanner />
        <UtmTracker />
        {process.env.VERCEL ? <SpeedInsights /> : null}
      </body>
    </html>
  );
}
