import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import 'shaka-player/dist/controls.css';
import '@/components/ShakaPlayer/shaka-override.css';
import { Providers } from './providers';
import { MainLayout } from '@/components/MainLayout';
import { CookieConsent } from '@/components/CookieConsent';
import { Toaster } from 'react-hot-toast';

// Validate GA_ID format to prevent XSS - must match GA4 format (G-XXXXXXXXXX)
const rawGaId = process.env.NEXT_PUBLIC_GA_ID;
const GA_ID = rawGaId && /^G-[A-Z0-9]{10,}$/.test(rawGaId) ? rawGaId : null;

export const metadata: Metadata = {
  title: 'Velled - Premium Adult Entertainment',
  description: 'Discover exclusive HD adult content on Velled. Watch, upload and share premium videos with adaptive streaming quality. Join the sophisticated adult entertainment community.',
  keywords: 'velled, adult videos, premium content, hd streaming, xxx videos, adult entertainment, upload videos',
  openGraph: {
    title: 'Velled - Premium Adult Entertainment',
    description: 'Discover exclusive HD adult content with adaptive streaming quality.',
    url: 'https://velled.com',
    siteName: 'Velled',
    images: [
      {
        url: 'https://velled.com/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Velled - Premium Adult Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Velled - Premium Adult Entertainment',
    description: 'Discover exclusive HD adult content with adaptive streaming quality.',
    images: ['https://velled.com/twitter-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  other: {
    'rating': 'adult',
    'content-type': 'adult',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[var(--bg-primary)] text-[var(--text-primary)]">
        {/* Google Analytics */}
        {GA_ID && (
          <>
            <Script
              strategy="afterInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${GA_ID}', {
                    page_path: window.location.pathname,
                    anonymize_ip: true,
                    cookie_flags: 'SameSite=None;Secure'
                  });
                `,
              }}
            />
          </>
        )}
        <Providers>
          <MainLayout>
            {children}
          </MainLayout>
          <CookieConsent />
          <Toaster 
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#141414',
                color: '#fff',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
