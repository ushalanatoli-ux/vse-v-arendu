import type { MetadataRoute } from 'next';
import { createPublicClient } from '@/lib/supabase/public';
import { CATEGORIES } from '@/lib/categories';
import { CITIES } from '@/lib/cities';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const sb = createPublicClient();

  const { data: listings } = await sb
    .from('listings')
    .select('slug,category,city,created_at')
    .eq('status', 'active');

  const urls: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: 'daily', priority: 1 },
  ];

  for (const c of CATEGORIES) {
    urls.push({ url: `${base}/${c.key}`, changeFrequency: 'daily', priority: 0.8 });
    for (const city of CITIES) {
      urls.push({
        url: `${base}/${c.key}/${city.key}`,
        changeFrequency: 'weekly',
        priority: 0.6,
      });
    }
  }

  for (const l of listings ?? []) {
    urls.push({
      url: `${base}/${l.category}/${l.slug}`,
      lastModified: l.created_at,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  return urls;
}