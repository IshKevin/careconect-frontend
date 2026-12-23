import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from '@/lib/api/auth';
import Providers from '@/components/Providers';
import { I18nProvider, LangBoundary } from '@/i18n/I18nProvider';
import { requestLang } from '@/i18n/server';
import site from '@/i18n/messages/site';

// Inter is downloaded at build time and served from our own domain (no request to Google from the browser).
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const viewport: Viewport = { themeColor: "#0f7a70" };

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await requestLang();
  return { title: site[lang].metaTitle, description: site[lang].metaDescription };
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
              <LangBoundary>{children}</LangBoundary>
            </AuthProvider>
          </I18nProvider>
        </Providers>
      </body>
    </html>
  );
}
