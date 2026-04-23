import type { Metadata } from 'next';
import { Providers } from '@/components/providers/Providers';
import { Navbar } from '@/components/common/Navbar';
import { CartDrawer } from '@/components/common/CartDrawer';
import { SiteFooter } from '@/components/common/SiteFooter';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'PropStudio — Hyper-Realistic Food Props',
    template: '%s · PropStudio',
  },
  description:
    'Premium hyper-realistic food props for photographers, filmmakers, and restaurant displays. Made in India.',
  keywords: [
    'food props',
    'food photography India',
    'artificial food',
    'restaurant display',
    'prop studio',
  ],
  openGraph: {
    title: 'PropStudio — Hyper-Realistic Food Props',
    description: 'Premium food props for photographers and creatives. Made in India.',
    type: 'website',
    locale: 'en_IN',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        <Providers>
          <Navbar />
          <div className="flex min-h-screen flex-col">
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
