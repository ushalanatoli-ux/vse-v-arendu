import './globals.css';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Всё в аренду — аренда инструмента и техники в Беларуси', template: '%s | Всё в аренду' },
  description: 'Аренда инструмента, стройтехники и оборудования в Минске и Бресте. Без онлайн-оплаты, оплата при получении.',
  openGraph: { type: 'website', siteName: 'Всё в аренду', locale: 'ru_BY' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}