import type { MetadataRoute } from 'next';
import { appUrl } from '@/lib/env';
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: '*', allow: '/', disallow: ['/account', '/observatory', '/sign-in', '/api/session', '/api/checkout', '/api/customer-portal'] }, sitemap: `${appUrl()}/sitemap.xml` }; }
