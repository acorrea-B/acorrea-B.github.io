# Motion language: "Settle" (site content and style refresh)

Principle: things arrive, they do not perform. Content rises a few pixels and settles on one house curve. Only `transform` and `opacity` animate. Nothing essential is conveyed by motion alone. No loop runs longer than 5 s.

## Evidence on the 1200 ms question

Audit of the front repo (read-only; no browser or profiler measurement):
- `app/template.tsx` applies `animate-page-in`. In `app/globals.css:178` that is `page-transition-in 500ms cubic-bezier(0.16,1,0.3,1) forwards`. The brief's "1200 ms" does not match the code. The nearest values are `reveal-x` 1400 ms and `meter-grow` 1100 ms, both decorative.
- Other durations in use: `.reveal` 600 ms (translateY 12px), `tile-in` 640 ms, `dialog-in` and `step-in` 420 ms, `content-resolve` 600 ms, `toast-rise` 180 ms.
- `globals.css:325` reduced-motion block only neutralises `.reveal`; other animations rely on per-use `motion-reduce:`.
- Decision: 1200 ms stays nowhere. Page enter is 240 ms. With an expo-like curve most travel happens in the first third, so 500 ms reads as slow on every navigation. Only the hero and watermark run longer (420 ms and 900 ms) because they play once per visit.

## Tokens

Names follow the design-system engineer's draft (`draft/spec/tokens.css`: `--duration-*`, `--ease-*`, `--stagger-step`). Values below are the motion designer's proposal; where they differ from the draft the draft changes.

| Token | Draft value | Proposed | Use |
|---|---|---|---|
| `--duration-instant` | (absent) | 90ms | press, toggle state |
| `--duration-short` | 150ms | 160ms | hover, focus, toast, exits, reduced fades |
| `--duration-base` | 300ms | 240ms | page enter, card enter |
| `--duration-long` | 600ms | 420ms | hero reveal, dialog open, resolve |
| `--duration-ambient` | (absent) | 900ms | watermark fade-in only, one-shot |
| `--duration-loop` | 1400ms | 1400ms | skeleton shimmer (under the 5 s cap) |
| `--duration-scheme` | (absent) | 200ms | scheme cross-fade |
| `--ease-emphasized` (settle) | cubic-bezier(.16,1,.3,1) | same | enters |
| `--ease-standard` | cubic-bezier(.2,0,0,1) | same | state changes, hover, loops |
| `--ease-exit` | (absent) | cubic-bezier(.4,0,1,1) | leaves |
| `--stagger-step` | 60ms | 50ms | list stagger |
| `--stagger-max` | (absent) | 5 (index cap, 6 items) | max added delay 250ms |
| `--enter-y` | (absent) | 8px (hero 16px) | translateY of entrances |

Stagger: `animation-delay: calc(min(var(--i), 5) * var(--stagger-step))`, with `--i` set per item.

Keyframe pattern: `from { opacity: 0; transform: translateY(var(--enter-y)) } to { opacity: 1; transform: none }`.

Named animations: `--animate-page-in`, `--animate-hero-rise`, `--animate-card-in`, `--animate-watermark-in`, `--animate-skeleton-glow` (exists), `--animate-content-resolve` (exists). They replace `tile-in`, `reveal-x`, `meter-grow` and the 600 ms `.reveal`.

## Reduced-motion rule (applies to every row)

Reduced motion keeps opacity fades and drops all translate, scale and shimmer travel. Entrances become a fade of `--duration-short` with delay 0. The end state is identical to full motion.

Change needed in the draft: its reduced blocks set every duration to 0ms, which drops the fades too. Instead, in both the media query and `[data-motion='reduced']`:
- `--enter-y: 0px`
- `--duration-base`, `--duration-long`: `var(--duration-short)` (a 160 ms fade)
- `--stagger-step: 0ms`
- `--duration-ambient` and `--duration-scheme`: 0ms (instant, see rows 3 and 6)
- `--animate-skeleton-glow` and `--animate-spinner`: replaced by a static state (see row 7)

## Catalogue

| # | Animation | Trigger | Tokens | Animates | Reduced-motion twin |
|---|---|---|---|---|---|
| 1 | Page enter | route mount (`app/template.tsx`) | duration-base 240ms, ease-emphasized, enter-y 8px | opacity, translateY | Fade 160ms, no translate |
| 2 | Hero reveal | first paint of landing hero | duration-long 420ms, ease-emphasized, enter-y 16px; eyebrow, headline, body, CTA staggered 50ms (4 items) | opacity, translateY | The four fade together in 160ms, no offset |
| 3 | Watermark fade-in | hero mount, once, starts with the headline | duration-ambient 900ms, ease-standard; opacity 0 to the resting value (resting opacity set by the art director) | opacity only | Appears at resting opacity at once. Decorative, `aria-hidden` |
| 4 | Card stagger | list or grid mount or entering viewport (once) | duration-base 240ms, ease-emphasized, stagger-step 50ms, cap 6, enter-y 8px | opacity, translateY | Fade 160ms, delay 0 |
| 5 | Hover / press | hover, focus-visible, active | hover: duration-short 160ms, ease-standard, color/opacity shift plus translateY -1px on cards. Press: duration-instant 90ms, scale(.98) | transform, opacity | Hover keeps the color change, drops the lift. Press becomes an opacity dip (.85), no scale. Focus ring is static |
| 6 | Scheme cross-fade | light/dark toggle or OS scheme change | duration-scheme 200ms, ease-standard; fixed snapshot layer of the old scheme fades out (or View Transitions, opacity only) | opacity of one layer | Instant swap. The change is conveyed by color |
| 7 | Skeleton shimmer | content pending | duration-loop 1400ms, ease-standard, infinite; highlight band translateX(-100% to 100%) on a clipped pseudo-element | transform | Static block at .6 opacity, no loop. `aria-busy="true"` on the region plus visually hidden status text |
| 8 | Skeleton resolve | data arrives | duration-long 420ms, ease-emphasized; skeleton fades out as content fades in with an 8px rise | opacity, translateY | Cross-fade 160ms, no rise |
| 9 | Dialog / overlay | open, close | open: duration-long 420ms, scale .98 to 1 plus opacity. Close: duration-short 160ms, ease-exit. Overlay fades 160ms | opacity, scale | Fade only, 160ms both ways |
| 10 | Toast | notification appears | duration-short 160ms, ease-emphasized, translateY 8px. Dismissal is by timer, not by motion | opacity, translateY | Fade only |
| 11 | Route exit | leaving a page | Omitted in the first release: static export has no exit hook, so the enter carries navigation | n/a | n/a |

Exceptions: the spinner (700 ms linear) is kept only inside a submitting button and becomes a static busy glyph plus `aria-busy` under reduced motion. `meter-grow` and `reveal-x` are retired from content surfaces; if a meter stays it uses duration-long with scaleX and shows the final width at once under reduced motion.

## Prototype toggle: `[data-motion]`

- Attribute on `<html>`: `data-motion="full" | "reduced"`, set by a visible control "Motion: full / reduced" in the prototype chrome.
- Initial value: `reduced` if `matchMedia('(prefers-reduced-motion: reduce)').matches`, else `full`. The choice persists in `sessionStorage` (no cookie).
- `full` forces full motion even when the OS asks for reduced, so a reviewer can compare both. The OS preference "always applies" in the draft's header comment; the prototype exception is for comparison only. Production honours only the OS media query.
- It takes effect without reload because the CSS reads the attribute through the tokens above. Running animations finish; none restart.
- The media query and the attribute share one rule set, so the toggle previews exactly what the OS preference does.

## Constraints check

- Only `transform` and `opacity` animate. The scheme change uses one snapshot layer, not a color transition across the tree. The one named exception is `color` and `background-color` on a single hovered control (paint only, no layout).
- Nothing essential rides on motion: loading is carried by `aria-busy` and the skeleton shape, scheme by color, toasts by text and role.
- Loops: only the skeleton shimmer, 1400 ms, ending when content resolves. None above 5 s.
- The `.js` gate is kept, so content is visible without script.
- Cost: hero has at most 4 staggered items plus 1 watermark layer (5 composited layers worst case). Card delays are capped at 6.

## Open points for the director

1. Watermark resting opacity belongs to the art director.
2. Confirm 240 ms page enter against the old 500 ms using the toggle.
3. View Transitions for scheme cross-fade is progressive: without it, the 200 ms snapshot layer; without that, an instant swap.
