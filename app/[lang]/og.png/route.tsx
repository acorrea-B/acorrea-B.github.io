import { ImageResponse } from 'next/og';

import { getDictionary, isLocale, locales } from '@/lib/i18n';

/**
 * Rendered once per locale at build time (static export) to out/<lang>/og.png and used for both
 * og:image and twitter:image. A route handler, not the opengraph-image file convention, because that
 * emits an extension-less file that GitHub Pages serves as application/octet-stream.
 */
export const dynamic = 'force-static';
const size = { width: 1200, height: 630 };

type ImageProps = { params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

// Ink Blue (hue 215): the dark neutrals and the dark action colour of globals.css, written as HSL.
const ink = 'hsl(215 10% 94%)';
const mutedInk = 'hsl(215 10% 68%)';
const canvas = 'hsl(215 10% 8%)';
const accent = 'hsl(215 80% 68%)';

export async function GET(_request: Request, { params }: ImageProps) {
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
