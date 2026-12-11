import { ImageResponse } from 'next/og';

import { getDictionary, isLocale, locales } from '@/lib/i18n';

/** Rendered once per locale at build time (static export); also used as the Twitter image. */
export const dynamic = 'force-static';
export const contentType = 'image/png';
export const size = { width: 1200, height: 630 };

/**
 * Language-neutral alt text: the name. A per-locale alt would need generateImageMetadata, which
 * `output: 'export'` cannot expand together with the [lang] segment (it drops `lang` from the params).
 */
export const alt = 'Janier Alejandro Banguera Correa';

type ImageProps = { params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

// Ink Blue (hue 215): the dark neutrals and the dark action colour of globals.css, written as HSL.
const ink = 'hsl(215 10% 94%)';
const mutedInk = 'hsl(215 10% 68%)';
const canvas = 'hsl(215 10% 8%)';
const accent = 'hsl(215 80% 68%)';

export default async function OpenGraphImage({ params }: ImageProps) {
  const { lang } = await params;
  const { brand, meta } = getDictionary(isLocale(lang) ? lang : 'en');

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 96px',
        background: canvas,
        color: ink,
      }}
    >
      <div style={{ width: 96, height: 8, background: accent, marginBottom: 48 }} />
      <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.1 }}>{brand.name}</div>
      <div style={{ fontSize: 44, color: accent, marginTop: 32 }}>{meta.jobTitle}</div>
      <div style={{ fontSize: 28, color: mutedInk, marginTop: 40 }}>acorrea-b.com</div>
    </div>,
    size,
  );
}
