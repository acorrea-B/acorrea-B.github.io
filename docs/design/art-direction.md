# Art direction: "Quiet Ink"

Open question for the operator: owner initials and display name are unconfirmed. "AC" (Alex Correa, from repo owner acorrea-B) is a placeholder, set in one `<text>` per SVG.

## 1. Direction
A professional site that reads like a well-set letter. Calm, editorial, first person. The monogram is a wax seal: large and faint in the hero, small and crisp in the nav. Flat surfaces, hairline borders, pill controls. One accent only, for links, primary action, focus and the seal. Do not colour every card. Serif display for hero and section titles, sans for UI. 1200px container, 96px section gap.

Alternatives rejected: "Signal Grid" (mono, dense, cool; risk: dev-tool coldness) and "Studio Warm" (big type, illustration; risk: playful, fights the flat/hairline base). Given up: visual spectacle; the hero must earn attention with type and proportion.

## 2. Hue options
All colour derives from `--brand-h`. Neutrals are the operator's fixed values at 10% saturation and take the brand hue.

| Option | --brand-h | Text accent light | Text accent dark | Fill light (+white label) | Fill dark (+bg-8% label) |
|---|---|---|---|---|---|
| A Ink Blue | 215 | hsl(215 60% 36%) | hsl(215 75% 68%) | hsl(215 62% 38%) | hsl(215 75% 68%) |
| B Petrol Green | 165 | hsl(165 80% 24%) | hsl(165 55% 56%) | hsl(165 80% 22%) | hsl(165 55% 56%) |
| C Terracotta | 18 | hsl(18 68% 36%) | hsl(18 70% 66%) | hsl(18 68% 38%) | hsl(18 70% 66%) |

Text-accent contrast on background / card / secondary:

| Option | Light scheme | Dark scheme | Fill + label | Fill vs page bg |
|---|---|---|---|---|
| A | 7.04 / 6.41 / 5.82 | 7.15 / 6.47 / 5.73 | 7.18 | 6.56 |
| B | 5.71 / 5.23 / 4.79 | 9.21 / 8.23 / 7.16 | 7.03 | 6.47 |
| C | 6.01 / 5.48 / 4.98 | 7.48 / 6.76 / 5.97 | 6.07 | 5.55 |

C was retuned: the first pass at L40 gave 4.28 on secondary and failed, so it moved to L36. Dark fills reuse the text accent with the bg-8% label. Focus ring uses the text accent (at least 3:1 everywhere).

Trade-offs:
- A: safest and most legible, least ownable.
- B: distinct and calm, comfortable margins; green sits near success, so state hues stay separate and carry icons; slightly corporate-finance.
- C: most human and ownable, tightest margin, warm hue near error red, may tint neutrals pinkish.

Recommendation: B Petrol Green (165). Distinct from default web blue, calm for daily workspace use, holds contrast in both schemes, suits the seal. Fallback A for conventional trust; C only if warmth outweighs the margin.

## 3. Monogram and watermark
Assets: `public/brand/monogram.svg` (200 viewBox, rings + serif initials + rule; hero and watermark) and `public/brand/monogram-mark.svg` (32 viewBox; nav 24-32px). currentColor, no gradients, aria-hidden. Outline glyphs to paths once initials are final.

Rules:
- Colour: brand text accent or text colour, never a fill grade.
- Opacity: light 0.05-0.08, dark 0.06-0.10, never above 0.10.
- Size: 520-640px in the hero at 1440, at most 25% cropped; never under 240px as a watermark.
- One watermark per view (the nav mark is chrome).
- Where: hero and empty states; on auth pages beside the form card only.
- Forbidden: behind form fields or any input; CV views and CV print/export; dense tables or lists; modals; body copy beyond a heading plus a short lead; print stylesheets; focus rings.
- aria-hidden, pointer-events none, hidden under forced-colors. One 600ms ease-out fade-in token, static under prefers-reduced-motion.

## 4. Hero (brand-centred, no photo)
Eyebrow (name, role), serif H1 as one first-person sentence, one lead line, primary pill CTA plus quiet text link to Projects. The seal is the only visual.
- 1440: two zones in the 1200 container, text 7/12 left, vertically centred; H1 64/1.05, lead 20 (max 36ch); seal 560px right, bleeding 80px past the container, opacity 0.07 light / 0.09 dark; min-height 640, then 96px gap.
- 768: single column; seal 360px top-right, 25% cropped; H1 48; CTAs on one row if they fit.
- 390: single column; H1 36, lead 17; full-width pill CTAs 44px+ with 12px gap; seal 240px top-right behind the eyebrow only, opacity 0.06; no horizontal scroll; no layout shift (CSS aspect-ratio, absolute).
- Below: Projects teaser (seeded https://profile.acorrea-b.com/), how it works, access request.

## 5. Semantic colours (HSL, independent of brand hue; ratios on hue-215 neutrals, other hues within 0.1)
| Role | Light | Dark | Light bg/card | Dark bg/card |
|---|---|---|---|---|
| evidence | hsl(205 70% 34%) | hsl(200 75% 66%) | 6.05 / 5.51 | 8.89 / 8.05 |
| review | hsl(38 85% 30%) | hsl(40 85% 62%) | 5.13 / 4.67 | 10.37 / 9.39 |
| error | hsl(0 70% 42%) | hsl(0 80% 70%) | 5.96 / 5.43 | 6.60 / 5.97 |
| success | hsl(145 65% 26%) | hsl(145 55% 58%) | 5.80 / 5.29 | 9.39 / 8.51 |

State is never colour-only (icon plus text). Chips: tint at L 92% (light) / 16% (dark) with the text colour above. Never use the brand accent for state.

## 6. Voice notes
1. Public pages speak as the owner, first person, plain and short ("I build...", "Here is what I made."). The workspace speaks to the user in second person ("Your profile", "Add a skill."). Spanish: native neutral Latin American tuteo, no voseo, no calques.
2. Calm and concrete: one idea per sentence, verbs over adjectives; no hype, no exclamation marks, no emoji; facts only when true.
3. Short: H1 under 12 words, lead under 25, buttons 1-3 words ("Request access", "See projects"). CV content stays English on every route.

## 7. Evidence and gaps
Ratios computed with a WCAG 2.x relative-luminance script (python3 -I, host arithmetic only, no build); not checked in a browser. Not done: production font choice, glyph outlining, prototype build, print and forced-colors checks, real initials. P/spec/research.md absent; front design/ docs not read (timebox).
