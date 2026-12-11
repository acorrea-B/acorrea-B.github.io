# Design tokens (contract draft, rev 1)

Source of truth: `spec/tokens.css`. The real `app/globals.css` `@theme` adopts the same names and values.
Switches on `<html>`: `data-hue="1|2|3"` (215 / 165 default / 18), `data-scheme="light|dark"` (absent = OS), `data-motion="reduced"` (the OS setting always applies too).
All colours are `hsl()`, derived from `--brand-h`. Light and dark share one `light-dark()` declaration. Tailwind utilities: `bg-canvas`, `text-ink`, `border-line`, and so on.

## Colour tokens (`--color-*`; H S% L, light / dark)

| Token | Light | Dark | Use |
|---|---|---|---|
| canvas | h 10% 96 | h 10% 8 | page background (operator) |
| surface | h 10% 92 | h 10% 12 | cards (operator) |
| surface-2 | h 10% 88 | h 10% 16 | secondary surfaces (operator) |
| ink | h 10% 8 | h 10% 94 | body text (operator) |
| ink-muted | h 10% 34 | h 10% 68 | secondary text (derived) |
| line | h 10% 80 | h 10% 24 | decorative hairline, exempt from contrast |
| line-strong | h 10% 46 | h 10% 52 | input and control boundaries, 3:1 |
| action | h 75% 28 | h 80% 68 | solid CTA fill |
| action-hover | h 75% 22 | h 80% 74 | CTA hover |
| action-fg | h 10% 98 | h 10% 8 | text on action |
| accent-text | h 80% 22 | h 90% 74 | links, icon strokes, focus ring |
| accent-fill | h 70% 32 | h 80% 60 | meters, indicators, active-nav bar (graphic, 3:1) |
| accent-wash | h 60% 88 | h 45% 20 | soft tint carrying accent-text |
| focus-ring | = accent-text | = accent-text | visible focus |
| evidence-text / -wash | 175 80% 24 / 175 45% 86 | 175 60% 64 / 175 45% 16 | proven result |
| review-text / -wash | 32 90% 26 / 40 85% 86 | 38 90% 66 / 38 60% 16 | pending review |
| error-text / -wash | 355 75% 36 / 355 70% 90 | 355 90% 74 / 355 55% 18 | validation error |
| success-text / -wash | 145 75% 22 / 145 45% 86 | 145 60% 64 / 145 45% 16 | success |
| watermark | ink hue 10% 8 / a0.05 | 10% 94 / a0.06 | monogram, decorative, aria-hidden |

## Contrast (WCAG 2.x; minimum over hue 215, 165 and 18; every pair meets its bar)

| Pair | Bar | Light | Dark |
|---|---|---|---|
| ink / canvas | 4.5 | 16.72 | 16.02 |
| ink / surface | 4.5 | 15.34 | 14.31 |
| ink / surface-2 | 4.5 | 13.92 | 12.46 |
| ink-muted / canvas | 4.5 | 6.18 | 8.06 |
| ink-muted / surface | 4.5 | 5.67 | 7.30 |
| ink-muted / surface-2 | 4.5 | 5.19 | 6.46 |
| line / canvas | none | 1.44 | 1.66 |
| line-strong / canvas | 3 | 3.84 | 4.77 |
| line-strong / surface | 3 | 3.52 | 4.32 |
| line-strong / surface-2 | 3 | 3.22 | 3.83 |
| action-fg / action | 4.5 | 4.87 | 7.10 |
| action / canvas | 3 | 4.67 | 7.10 |
| action / surface | 3 | 4.29 | 6.43 |
| accent-text / canvas | 4.5 | 6.47 | 8.54 |
| accent-text / surface | 4.5 | 5.94 | 7.73 |
| accent-text / surface-2 | 4.5 | 5.43 | 6.84 |
| accent-text / accent-wash | 4.5 | 5.89 | 6.24 |
| accent-fill / surface | 3 | 3.59 | 4.92 |
| accent-fill / canvas | 3 | 3.91 | 5.43 |
| evidence-text / surface | 4.5 | 5.07 | 9.75 |
| evidence-text / canvas | 4.5 | 5.57 | 10.92 |
| evidence-text / evidence-wash | 4.5 | 4.83 | 7.33 |
| review-text / surface | 4.5 | 6.30 | 9.56 |
| review-text / canvas | 4.5 | 6.92 | 10.70 |
| review-text / review-wash | 4.5 | 6.15 | 7.51 |
| error-text / surface | 4.5 | 6.58 | 6.58 |
| error-text / canvas | 4.5 | 7.23 | 7.37 |
| error-text / error-wash | 4.5 | 5.78 | 6.14 |
| success-text / surface | 4.5 | 6.20 | 9.40 |
| success-text / canvas | 4.5 | 6.81 | 10.52 |
| success-text / success-wash | 4.5 | 5.85 | 7.19 |

focus-ring inherits the accent-text ratios (5.43 or more on every surface). Not measured: ink-muted on the semantic washes. Method: sRGB relative luminance from the HSL values, script run in node:22-alpine; re-run when hues change. A single lightness set serves all three hues (hue 165 forced L at or below 28 for action and 22 for accent-text).

## Other tokens

| Group | Tokens |
|---|---|
| Type (unchanged from Seline) | `--text-caption` 10, `label` 12, `meta` 13, `body` 14, `body-md` 15, `body-lg` 16, `title-sm` 18, `subheading` 20, `heading-sm` 32, `display` 52 (each with `--line-height` and `--letter-spacing`); `--font-roobert`, `--font-inter`; weights 400/500/600 |
| Spacing | `--spacing-0, 4, 8, 12, 16, 24, 32, 40, 44, 48, 64, 80, 96, 160`; `--spacing-section` 96; `--spacing-hit` 44 |
| Layout | `--container-page` 1200px; breakpoints sm 640, md 768, lg 1024, xl 1280 |
| Radius | icons 4, inputs 6, cards 10, feature-card 16, buttons/tags/full 9999 |
| Shadow | `--shadow-overlay` only (surfaces are flat) |
| Motion | `--duration-instant` 90, `--duration-short` 160, `--duration-base` 240, `--duration-long` 420, `--duration-ambient` 900, `--duration-loop` 1400, `--duration-scheme` 200 (ms), `--ease-standard` cubic-bezier(.2,0,0,1), `--ease-emphasized` cubic-bezier(.16,1,.3,1), `--ease-exit` cubic-bezier(.4,0,1,1), `--stagger-step` 50ms, `--stagger-max` 5 (index cap) |
| Animations | `animate-page-in`, `content-resolve`, `toast-rise`, `overlay-in`, `dialog-in`, `skeleton-glow`, `spinner` |

Reduced motion (`prefers-reduced-motion: reduce` and `[data-motion="reduced"]`), per `spec/motion.md`: `--duration-base` and `--duration-long` become `var(--duration-short)` (a 160ms fade), `--duration-instant`, `--duration-ambient`, `--duration-scheme`, `--duration-loop` and `--stagger-step` go to 0ms, `animate-skeleton-glow` and `animate-spinner` become `none`, `scroll-behavior: auto`. Consumers drop translate and scale (motion.md rows 1 to 6).

Open: art-direction.md section 5 proposes different semantic colours (evidence hsl(205 70% 34%), review hsl(38 85% 30%), error hsl(0 70% 42%), success hsl(145 65% 26%), with dark pairs). This file keeps the values verified above; swap them in if the art director's set is chosen and re-run the contrast script.

## Departures from Seline

1. Hex palette becomes HSL; a dark scheme is added; neutrals follow the operator lightness values.
2. `action` moves from black ink to a brand-hue fill (the operator requires state and action colours to carry their own saturation).
3. Semantic text/wash pairs (evidence, review, error, success), each in light and dark.
4. All card shadows removed (flat surfaces); one `shadow-overlay`.
5. Named motion tokens; the 1200ms page transition becomes `duration-base` 240ms.
6. New tokens: `line-strong` (3:1 control borders, split from the hairline), `spacing-section`, `spacing-hit`, `watermark`.

## Migration map (current hex token to new name)

| Current | New |
|---|---|
| stone-canvas | canvas |
| pure-white | surface (card) or canvas, by use |
| stone-border | line |
| stone-muted | line-strong, or ink-muted by use |
| ash-gray, warm-gray | ink-muted |
| ink-black, soot | ink |
| sky-wash, sky-wash-soft | accent-wash |
| cyan-signal, cyan-edge | accent-fill (indicators) or action (CTA fill) |
| cyan-text, cyan-text-strong | accent-text |
| teal-text, teal-strong | evidence-text |
| teal-wash, teal-wash-soft | evidence-wash |
| amber-text / amber-wash | review-text / review-wash |
| alert | error-text (new: error-wash) |
| (none) | success-text/-wash, watermark, focus-ring, action-hover, action-fg |
| shadow-md, -sm, -subtle, -xl | removed; shadow-overlay |
| `--animate-*` ad hoc durations (500-1400ms) | duration-short/base/long/loop tokens |

Real-app note: `app/globals.css` imports only `tailwindcss/theme.css` and `utilities.css` in layers; port the `@theme static` block, the `[data-hue]`/`color-scheme` rules and the reduced-motion rules unchanged. Replace the `rgba()` literals (teal-wash) with the HSL tokens.
