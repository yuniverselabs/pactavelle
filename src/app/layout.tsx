import type { Metadata } from 'next';
import { product } from '@/config/product';
import { appUrl } from '@/lib/env';
import '@/styles/globals.scss';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()), title: { default: product.seo.title, template: `%s | ${product.name}` },
  description: product.seo.description, applicationName: product.name,
  openGraph: { type: 'website', title: product.seo.title, description: product.seo.description, siteName: product.name },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to content</a><SiteHeader />{children}<SiteFooter /></body></html>;
}
