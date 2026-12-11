import type { MetadataRoute } from 'next';

import { locales } from '@/lib/i18n';
import { localeUrl } from '@/lib/seo';

/** Required by `output: 'export'`: the sitemap is generated once at build time. */
export const dynamic = 'force-static';

/** Lists exactly the locale pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return locales.map((lang) => ({ url: localeUrl(lang) }));
}
