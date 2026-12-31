import type { Metadata } from "next";
import { CookieBanner } from "./components/shared/cookie-banner";
import localFont from "next/font/local";
import { THEME_PREFERENCE_KEY } from "./lib/theme";
import "./globals.css";
import "./components/public/spa-benefits.css";
import "./components/public/about-carousel.css";

const siteUrl = "https://www.spaexpresscambucas.com.br";

const title =
  "SPA Express Cambucás | Massagem e Estética em Guapimirim";

const description =
  "Massagens, estética e cuidados de bem-estar em Guapimirim. Conheça os serviços do SPA Express Cambucás e agende seu horário online.";

const daySpaJsonLd = {
  "@context": "https://schema.org",
  "@type": "DaySpa",
  "@id": `${siteUrl}/#day-spa`,

  name: "SPA Express Cambucás",
  description,
  url: siteUrl,

  logo: `${siteUrl}/logo-spa.png`,
  image: `${siteUrl}/logo-spa.png`,

  telephone: "+5521971621509",

  address: {
    "@type": "PostalAddress",
    streetAddress: "Avenida Dedo de Deus, 1200 – 2º Andar – Cantagalo",
    addressLocality: "Guapimirim",
    addressRegion: "RJ",
    postalCode: "25945-412",
    addressCountry: "BR",
  },

  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: [
      "https://schema.org/Monday",
      "https://schema.org/Tuesday",
      "https://schema.org/Wednesday",
      "https://schema.org/Thursday",
      "https://schema.org/Friday",
      "https://schema.org/Saturday",
    ],
    opens: "08:00",
    closes: "20:00",
  },

  sameAs: [
    "https://www.facebook.com/p/Spa-Express-cambucas-100063744964224/",
    "https://www.instagram.com/estetica.spa.express/",
  ],

  areaServed: {
    "@type": "City",
    name: "Guapimirim",
  },

  currenciesAccepted: "BRL",
};

const display = localFont({
  src: "./fonts/playfair-display/PlayfairDisplay-Variable.ttf",
  variable: "--font-display",
  weight: "500 700",
  style: "normal",
  adjustFontFallback: "Times New Roman",
  display: "swap",
});

const sans = localFont({
  src: "./fonts/montserrat/Montserrat-Variable.ttf",
  variable: "--font-sans",
  weight: "400 700",
  style: "normal",
  adjustFontFallback: "Arial",
  display: "swap",
});

const headerFont = localFont({
  src: "./fonts/dm-sans/DMSans-Variable.ttf",
  variable: "--font-header",
  weight: "100 1000",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: title,
    template: "%s | SPA Express Cambucás",
  },

  description,
  applicationName: "SPA Express Cambucás",

  icons: {
    icon: [
      {
        url: "/favicon.png",
        type: "image/png",
        sizes: "500x500",
      },
    ],
    shortcut: "/favicon.png",
    apple: [
      {
        url: "/favicon.png",
        type: "image/png",
        sizes: "500x500",
      },
    ],
  },

  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "SPA Express Cambucás",
    title,
    description,
    images: [
      {
        url: "/logo-spa.png",
        alt: "SPA Express Cambucás",
      },
    ],
  },

  twitter: {
    card: "summary",
    title,
    description,
    images: ["/logo-spa.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              if (localStorage.getItem(${JSON.stringify(THEME_PREFERENCE_KEY)}) === "dark") {
                document.documentElement.classList.add("dark-theme");
              }
            } catch {}`,
          }}
        />
      </head>
      <body className={`${display.variable} ${sans.variable} ${headerFont.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(daySpaJsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <CookieBanner />
        {children}
      </body>
    </html>
  );
}
