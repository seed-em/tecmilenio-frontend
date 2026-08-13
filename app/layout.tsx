import type { Metadata } from "next";
import { Montserrat, Mulish } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { GeoLocaleProvider } from "@/lib/i18n/GeoLocaleProvider";
import HeaderServer from "@/components/server/HeaderServer";
import FooterServer from "@/components/server/FooterServer";
import NavigationTracker from "@/components/NavigationTracker";
import UserLocationGlobal from "@/components/UserLocationGlobal";
import { cookies, headers } from "next/headers";
import { getHeader } from "@/services/header";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
  weight: ["200", "300", "400", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Tecmilenio",
  description: "Tecmilenio",
  icons: {
    icon: [
      { url: "/favicon/favicon.ico" },
      { url: "/favicon/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon/favicon-96x96.png", sizes: "96x96" },
    ],
    apple: "/favicon/apple-touch-icon.png",
  },
  manifest: "/favicon/site.webmanifest",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const ga4Id = process.env.NEXT_PUBLIC_GA4_ID;
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;

  const parseScriptIdSrcFromHtml = (html: string | null | undefined): { id?: string; src?: string } | null => {
    if (!html || typeof html !== 'string') return null;
    if (!html.toLowerCase().includes('<script')) return null;
    const idMatch = html.match(/\bid\s*=\s*("([^"]+)"|'([^']+)'|([^\s>]+))/i);
    const srcMatch = html.match(/\bsrc\s*=\s*("([^"]+)"|'([^']+)'|([^\s>]+))/i);
    const id = (idMatch?.[2] ?? idMatch?.[3] ?? idMatch?.[4] ?? undefined)?.trim();
    const src = (srcMatch?.[2] ?? srcMatch?.[3] ?? srcMatch?.[4] ?? undefined)?.trim();
    if (!id && !src) return null;
    return { id, src };
  };

  // Detectar locale del request (cookie seteada por middleware o Accept-Language)
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get('geo-locale')?.value;
  const hdrs = await headers();
  const accept = hdrs.get('accept-language') || '';
  const initialLocale: 'es' | 'en' = cookieLocale === 'en' || cookieLocale === 'es' ? cookieLocale : (/^en/i.test(accept) ? 'en' : 'es');

  const headerData = await getHeader(initialLocale, { cache: 'no-store' });
  const assistantBtn = headerData.floatingButtons?.find((b) => {
    const key = (b.functionName || '').toLowerCase();
    return key.includes('asistente') || b.functionTid === '113' || b.functionTid === '83';
  });
  const assistantScript = parseScriptIdSrcFromHtml(assistantBtn?.configurationHtml);

  return (
    <html lang={initialLocale}>
      <head>
        <meta
          name="description"
          content="Tecmilenio: programas educativos, bienestar y tecnología para impulsar tu propósito. Descubre oferta académica, becas y vida estudiantil."
        />

        <Script
          id="datalayer-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: "window.dataLayer = window.dataLayer || [];",
          }}
        />

        {gtmId ? (
          <Script
            id="gtm"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html:
                "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':" +
                "new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0]," +
                "j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;" +
                "j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;" +
                "f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','" +
                gtmId +
                "');",
            }}
          />
        ) : null}

        {ga4Id ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="afterInteractive"
            />
            <Script
              id="ga4-init"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html:
                  "window.dataLayer = window.dataLayer || [];" +
                  "function gtag(){dataLayer.push(arguments);}" +
                  "window.gtag = gtag;" +
                  "gtag('js', new Date());" +
                  `gtag('config', '${ga4Id}', { send_page_view: false });`,
              }}
            />
          </>
        ) : null}

        <Script
          id={assistantScript?.id}
          src={assistantScript?.src}
          strategy="lazyOnload"
          defer
          async
        />
      </head>
      <body className={`${montserrat.className} ${montserrat.variable} ${mulish.variable} antialiased`}>
        {gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        ) : null}
        <GeoLocaleProvider initialLocale={initialLocale}>
          <UserLocationGlobal />
          <NavigationTracker />
          <HeaderServer />
          {children}
          <FooterServer />
        </GeoLocaleProvider>
      </body>
    </html>
  );
}
