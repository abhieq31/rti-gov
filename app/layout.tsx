import type { Metadata } from 'next';
import './globals.css';
import './redesign.css';
import { LanguageProvider } from '@/components/language-provider';

export const metadata: Metadata = {
  metadataBase: new URL('https://rti-gov.vercel.app'),
  title: {
    default: 'RTI Online unofficial concept | Ask for the record',
    template: '%s',
  },
  description: 'Unofficial citizen-first concept for a Central Government RTI request. Start with the record you want and leave with a prototype registration number and statutory due date. Nothing is filed or charged.',
  applicationName: 'RTI Online unofficial concept',
  authors: [{ name: 'RTI.gov independent concept team' }],
  creator: 'RTI.gov independent concept team',
  keywords: ['RTI', 'Right to Information Act', 'RTI request online', 'RTI status', 'RTI first appeal', 'public authority India'],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  openGraph: {
    title: 'RTI Online unofficial concept | Ask for the record',
    description: 'Unofficial concept for India’s Central RTI service. Start with a sentence, not a ministry name. Nothing is filed or charged.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'RTI Online unofficial concept — ask for a record and leave with a due date' }],
    type: 'website',
    locale: 'en_IN',
    siteName: 'RTI Online unofficial concept',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RTI Online unofficial concept | Ask for the record',
    description: 'Unofficial concept for India’s Central RTI service. Start with a sentence, not a ministry name. Nothing is filed or charged.',
    images: ['/og.png'],
  },
  category: 'civic information',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <body><LanguageProvider>{children}</LanguageProvider></body>
    </html>
  );
}
