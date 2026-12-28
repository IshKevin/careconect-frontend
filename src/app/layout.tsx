import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from '@/lib/api/auth';
import Providers from '@/components/Providers';
import { I18nProvider } from '@/i18n/I18nProvider';
import { requestLang } from '@/i18n/server';
import site from '@/i18n/messages/site';
import { PORTAL } from '@/lib/portal';
import { portalUrl } from '@/lib/portals';

// Inter is downloaded at build time and served from our own domain (no request to Google from the browser).
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const viewport: Viewport = { themeColor: "#048679" };

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await requestLang();
  // metadataBase: absolute URLs for the Open Graph image (src/app/opengraph-image.png) and the icons.
  return { metadataBase: new URL(portalUrl(PORTAL)), title: site[lang].metaTitle, description: site[lang].metaDescription };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The first language: the one this browser chose, else its own language if Kinyarwanda or French, else Kinyarwanda.
  const { lang, chosen } = await requestLang();
  return (
    <html lang={lang} className={inter.variable} suppressHydrationWarning>
      <body>
        <Providers>
          <I18nProvider initialLang={lang} chosen={chosen}>
            <AuthProvider>
              {children}
            </AuthProvider>
          </I18nProvider>
        </Providers>
      </body>
    </html>
  );
}
