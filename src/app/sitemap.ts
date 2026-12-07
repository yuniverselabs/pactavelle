import type { MetadataRoute } from 'next';
import { appUrl } from '@/lib/env';
export default function sitemap(): MetadataRoute.Sitemap { const base = appUrl(); return ['', '/demo', '/how-it-works', '/developers', '/pricing', '/terms', '/privacy', '/acceptable-use'].map(path => ({ url: `${base}${path}`, changeFrequency: 'monthly' as const, priority: path === '' ? 1 : 0.7 })); }
