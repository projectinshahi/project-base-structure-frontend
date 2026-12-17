import type { MetadataRoute } from 'next';
import { site } from '@/config/site';

/** Public pages only; add marketing pages here as the project grows. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, changeFrequency: 'monthly', priority: 1 }];
}
