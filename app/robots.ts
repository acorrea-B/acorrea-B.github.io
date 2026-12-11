import type { MetadataRoute } from 'next';

import { siteOrigin } from '@/lib/seo';

/** Required by `output: 'export'`: robots.txt is generated once at build time. */
export const dynamic = 'force-static';

/** Allows everything and points to the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${siteOrigin}/sitemap.xml` };
}
