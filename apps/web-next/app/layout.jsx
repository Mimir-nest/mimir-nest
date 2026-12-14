import { Fraunces, Inter, JetBrains_Mono, Press_Start_2P } from "next/font/google";
import { Toaster } from "sonner";
import Script from "next/script";
import CookieBanner from "@/components/layout/CookieBanner";
import SkipLink from "@/components/layout/SkipLink";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({ variable: "--font-mono-face", subsets: ["latin"], display: "swap" });
const display = Fraunces({ variable: "--font-display-face", subsets: ["latin"], axes: ["opsz"], display: "swap" });
const pixel = Press_Start_2P({ variable: "--font-pixel", weight: "400", subsets: ["latin"], display: "swap" });

// runs before paint so a reader who chose dark doesn't see a white flash; everyone else gets white, whatever their OS says
const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;
// swaps the tab title while the visitor is on another tab; restores whatever the page's title is when they return
const AWAY_SCRIPT = `(function(){var AWAY=["Come back! 👀 · Mimir Nest","We miss you already 🥺","Your incident is still open ⏳","Psst… your tab is still here 👋"],real=null;document.addEventListener("visibilitychange",function(){if(document.hidden){real=document.title;document.title=AWAY[Math.floor(Math.random()*AWAY.length)]}else if(real!==null){if(AWAY.indexOf(document.title)!==-1)document.title=real;real=null}})})()`;

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export const metadata = {
  metadataBase: new URL("https://mimirnest.vercel.app"),
  // no title template: every page title already ends with the brand, a template doubled it
  title: {
    default: "Mimir Nest | Build it. Break it. Debug it.",
  },
  description: "Mimir Nest is a free, open-source engineering practice platform: fix planted bugs in realistic codebases in Bug Squash Arena, and design systems on an interactive canvas. Learn backend engineering by breaking things.",
  keywords: [
    "bug squash interview",
    "debugging practice",
    "debugging interview preparation",
    "system design simulator",
    "system design practice",
    "system design interview",
    "backend engineering practice",
    "incident debugging",
    "open-source engineering platform",
    "placement DSA preparation",
    "coding interview preparation"
  ],
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/icon.png?v=2", type: "image/png", sizes: "512x512" },
      { url: "/favicon-16x16.png?v=2", type: "image/png", sizes: "16x16" },
      { url: "/favicon-32x32.png?v=2", type: "image/png", sizes: "32x32" },
    ],
    apple: [
      { url: "/apple-touch-icon.png?v=2", type: "image/png", sizes: "180x180" },
    ],
  },
  manifest: "/site.webmanifest?v=2",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://mimirnest.vercel.app",
    title: "Mimir Nest | Build it. Break it. Debug it.",
    description: "Mimir Nest is a free, open-source engineering practice platform: fix planted bugs in realistic codebases in Bug Squash Arena, and design systems on an interactive canvas. Learn backend engineering by breaking things.",
    siteName: "Mimir Nest",
    images: [
      {
        url: "/logo/logo.png",
        width: 512,
        height: 512,
        alt: "Mimir Nest Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mimir Nest | Build it. Break it. Debug it.",
    description: "Mimir Nest is a free, open-source engineering practice platform: fix planted bugs in realistic codebases in Bug Squash Arena, and design systems on an interactive canvas. Learn backend engineering by breaking things.",
    images: ["/logo/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: [
      "5w8gnos2EMpvOaxww-8unXKrbq22ddUe_Wd82N-liqA",
      "tKlzGrT5tjEpJvKM3Bm-xgEK0GPXgfIt6gkkimEKP_U",
    ],
  },
};

export default function RootLayout({ children }) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Mimir Nest",
    "url": "https://mimirnest.vercel.app",
    "logo": "https://mimirnest.vercel.app/logo/logo.png",
    "sameAs": [
      "https://github.com/Mimir-nest/mimir-nest"
    ]
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Mimir Nest",
    "url": "https://mimirnest.vercel.app",
    "description": "Mimir Nest is a free, open-source engineering practice platform: fix planted bugs in realistic codebases in Bug Squash Arena, and design systems on an interactive canvas. Learn backend engineering by breaking things.",
    "license": "https://opensource.org/licenses/MIT",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://mimirnest.vercel.app/placement-dsa?search={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} ${pixel.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: AWAY_SCRIPT }} />
      </head>
      <body
        className={`${inter.className} bg-mn-background text-on-background antialiased`}
        suppressHydrationWarning
      >
        <SkipLink />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-M77BK6T7"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
          }}
        />
        <CookieBanner />
      </body>
    </html>
  );
}

