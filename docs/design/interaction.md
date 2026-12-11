# Interaction specification: site content and style refresh

Owner: senior-interaction-designer. Status: draft 1 (account menu = disclosure panel, accepted by coordinator). To reconcile with `screens.md`.
Scope: behaviour only. No change to auth, session, route or cookie logic. Implementable with the existing stack (React, Tailwind v4, native elements).
Code read (read-only): `components/account-menu.tsx`, `language-select.tsx`, `app-shell.tsx`, `ui.tsx`. Token names are placeholders until the design-tokens contract fixes them.

## 0. Principles (felt behaviour)

1. Every control answers within 100 ms with a visible change (hover, press) before any work finishes.
2. Focus is a ring you can always find: 2 px outline, 2 px offset, text-grade brand hue, 3:1 against both neighbours, both schemes. Never removed.
3. Waiting is a designed view: a skeleton shaped like the result, then a short resolve. No bare spinners, no layout shift.
4. Nothing moves the page: every state keeps the control's box.
5. Motion is optional: under `prefers-reduced-motion: reduce`, transforms drop to 0 ms, opacity steps stay at most 100 ms, shimmer becomes a static tone.

State vocabulary: D default, H hover (pointer only, `@media (hover:hover)`, never the only cue), F focus-visible, A active (pressed, 80 ms), X disabled, L loading, E error, S selected/current.

## 1. Shared primitives

| Control | D | H | F | A | X | L |
|---|---|---|---|---|---|---|
| Primary button (pill, min 44 px) | brand fill, on-brand text | fill one step darker | ring + offset | two steps darker, translateY(1px) | 50% opacity, `disabled` | label stays, 16 px spinner in icon slot, `aria-busy=true`, fixed width, repeat clicks ignored |
| Ghost button | transparent, hairline | secondary tone | ring | tone step | 50% | as primary |
| Text link | underline offset 3 px, text-grade accent | underline 2 px | ring | tone step | n/a | n/a |
| Text field (min 44 px) | hairline | border one step stronger | brand border + 3 px soft halo (>= 3:1) | n/a | muted fill, `disabled` | `readonly` while submitting |
| Native select | no chrome plus 1 px bottom hairline | secondary tone | ring (outline, not removed) | OS picker | n/a | n/a |

Targets: all >= 44 x 44 CSS px including icon-only controls (scheme segments, hue swatches, show-password, collapse). Gap between adjacent targets >= 8 px.

## 2. Scheme toggle (system / light / dark)

Pattern: `role="radiogroup"` labelled "Color scheme" / "Esquema de color", three 44 px segments (System, Light, Dark), each a real `<input type="radio">` restyled; arrow keys move focus and selection natively, Tab leaves the group (one tab stop).
Alternatives rejected: single cycling icon button (hides state, cannot show System, announces poorly); menu button (extra open/close step for three choices).
Placement: public header (right of language select), workspace account panel (row beside Language), prototype switcher bar.

| State | Behaviour |
|---|---|
| D | Stored choice selected; none stored means System. |
| H | Segment tone step. |
| F | Ring on the focused segment. |
| A | Tone step. |
| S | Filled segment plus icon (monitor, sun, moon); `checked` is the accessible state. |
| X | Never disabled. |

Behaviour:
- Apply: set `data-scheme="light|dark"` and `color-scheme` on `<html>` immediately. System removes the stored key and re-reads `matchMedia('(prefers-color-scheme: dark)')`.
- While System is selected, a media-query `change` listener updates the page live.
- Persist: `localStorage` key `scheme` = `light` | `dark`; absent = System. No cookie, no network. Storage failure is swallowed (choice lasts the page view).
- No flash on load: a tiny blocking inline script in `<head>` (static-export safe) reads `scheme`, falls back to `matchMedia`, sets `data-scheme` and `color-scheme` before first paint; `<meta name="color-scheme" content="light dark">` covers the earliest frame. The toggle renders unchecked on the server and sets `checked` in an effect inside a fixed-size box (no shift). `suppressHydrationWarning` on `<html>` only.
- Transition: instant on first paint, 160 ms afterwards; none under reduced motion; never animate layout.
- Announcement: no live region (the visible change is the confirmation).
- Cross-tab: `storage` event syncs other tabs (nice to have).

## 3. Language switch (behaviour unchanged)

Kept exactly: native `<select>` labelled by the locale's `language` string; on change to another locale, public pages do a full-document navigation to `swapLocalePath(path)`; the account-panel variant uses `router.push(swapLocalePath(pathname))`. No cookie or route logic touched.
Presentation additions only: 44 px row, options "English" / "Espanol" with `lang` on each option, visible focus ring (the current class has none), scheme and hue survive the switch via `localStorage` (same origin).
Focus after switch: a full document load starts at the top (skip link is the first stop). In the account panel the panel closes on change.

| State | Behaviour |
|---|---|
| D | Shows current language. |
| H | Secondary tone. |
| F | Ring around the select. |
| A | OS picker opens. |
| L | Between change and new document: `aria-busy`, no extra spinner (browser navigation is the feedback). |
| X | n/a |

## 4. Prototype hue bar (design-time only, never ships)

Pinned bar offering 2 to 3 hue options plus scheme toggle, language select and screen selector.
- Semantics: `radiogroup` "Brand hue" of 44 px swatch radios; each named ("Hue 1, teal"), selected swatch shows a check and a 2 px ring (not colour only).
- Behaviour: sets `--brand-h` on `<html>`; every brand token is `hsl(var(--brand-h) S L)`, so the page re-tints at once (160 ms colour transition, none under reduced motion). A hue failing 4.5:1 text-grade contrast is not offered.
- Persistence: `localStorage` `proto-hue`, restored by the same pre-paint script as the scheme.
- Placement: fixed, bottom-centre on desktop, full-width bottom sheet on mobile; body gets bottom padding equal to the bar height so it never covers content. Above content, below the account panel.
- Collapse: 44 px disclosure button (`aria-expanded`); state persists.

## 5. Account panel (disclosure, accepted)

Decision: replace the `role="menu"` contract with a disclosure panel. Reason: it holds mixed controls (links, a button, a select, a radiogroup), and a disclosure has a truthful contract with no custom arrow-key code. Trade-off: no arrow-key navigation; gains correctness and simplicity.
- Trigger: `<button aria-expanded aria-controls="account-panel">` (drop `aria-haspopup="menu"`); panel is a plain list: Update profile (link), Language row, Scheme row, Sign out (button; navigates to `/logout/`, logic unchanged).
- Enter/Space toggles. On open, focus stays on the trigger; Tab enters the panel in DOM order and continues to the page after the last item (no trap). Escape closes and RETURNS focus to the trigger. Outside pointer press closes without stealing focus. Tabbing out of the panel closes it.
- Visual: min 200 px wide, 8 px below trigger, 160 ms opacity + 4 px rise (instant under reduced motion); on mobile it is static and full width (as now). Items 44 px.

| State | Trigger | Item |
|---|---|---|
| D | ghost "Account" | transparent |
| H | tone | secondary tone |
| F | ring | inset ring (not clipped by panel overflow) |
| A | tone step | tone step |
| S (open) | `aria-expanded=true`, pressed look | n/a |
| L | n/a | Sign out: `aria-busy` after click until navigation |
| X | n/a | n/a |

## 6. Projects card affordance and external links

Whole card is one link (no nested interactives): `<li><a href target="_blank" rel="noopener noreferrer">` containing title (heading), one-line summary, visible domain, decorative external-link icon (`aria-hidden`). Reason: one tab stop per project, large target, single destination.
Announcement: accessible name = "Title, domain" plus visually hidden "(opens in a new tab)" / "(se abre en una pestana nueva)" from i18n keys. Domain text and icon are both visible, so the cue is not icon-only. List is a `<ul>` labelled "Projects" so the count is announced.

| State | Behaviour |
|---|---|
| D | surface, hairline border, muted icon |
| H | border to brand, icon nudges 2 px up-right (120 ms), title underline; shadow stays flat |
| F | ring around the card following its radius; same icon nudge |
| A | surface tone step, icon returns |
| X | n/a (an entry without URL is not listed) |
| L | none ships (static data) |
| Empty | one sentence "No projects to show yet." in card style (data-only additions could empty the list) |

Opens in a new tab; no JS, no tracking. Reading order: title, summary, domain, new-tab note.

## 7. Form error pattern (login, register)

Message = what happened, why, next step, in second person, no codes. en: "We couldn't sign you in. The email or password doesn't match. Check them and try again." Same structure in es (native, not literal).
- Field-level: error `<p id>` under the field, `aria-invalid="true"`, `aria-describedby`; error border plus icon plus text (never colour only). Reserve one line of height per field to avoid shift.
- Form-level (auth/server/network failure): summary above the submit button, `role="alert"`, injected into an already-mounted region; lists affected fields as in-page links. Confirmations use `role="status"` (existing convention).
- Timing: validate on submit, not on blur. After the first failed submit a field revalidates on change and clears when valid.
- Focus on failure: first invalid field, or the summary (`tabindex="-1"`) for form-level errors.
- Submit L: `aria-busy` (not `disabled`, which drops focus), label "Signing in...", fixed width, inputs `readonly`.
- Success: after navigation focus lands on the new page `h1` (`tabindex=-1`).
- Rate-limit/network: same structure; next step "Try again in a minute" / "Check your connection".
- Contrast: error text >= 4.5:1 in both schemes (lighter error hue in dark).

## 8. Dashboard loading view

Shell (nav, header) renders immediately and is real. Main area shows a skeleton shaped like the result: title row (one block), three summary cards at the loaded card's `min-height`, one list block. Container `aria-busy="true"` with an sr-only `role="status"` "Loading your workspace"; no "ready" announcement (too chatty).
Timing: skeleton appears only after 150 ms of waiting and, once shown, stays >= 300 ms. Shimmer is a 1.6 s gradient sweep (static tone under reduced motion). Resolve: content fades 0 to 1 over 160 ms in place, no movement or size change. Focus is not moved on resolve.
Error: skeleton is replaced by an error card with the section 7 structure and a "Try again" button that restores the skeleton. Hooks: existing `components/skeleton.tsx` and the shell `busy` prop.

## 9. Screens: state tables and focus order

Every page: skip link is the first tab stop ("Skip to main content" / "Saltar al contenido"), visible on focus, targets `<main id="main" tabindex="-1">`. DOM order equals visual order; no positive `tabindex`. The watermark is `aria-hidden`, `pointer-events:none`, never behind form fields or text blocks, absent in print.

### 9.1 Landing
Landmarks: `header` (banner) with `nav`, `main` (one h1), `footer`.
Focus order: 1 skip link, 2 brand link, 3 header nav (Projects, Sign in), 4 language select, 5 scheme radiogroup (one stop), 6 hero primary action, 7 hero secondary link, 8 section links in reading order, 9 Projects teaser cards (one stop each), 10 footer links.

| Element | D | H | F | A | X | L |
|---|---|---|---|---|---|---|
| Brand link | mark + name | underline | ring | tone | n/a | n/a |
| Nav link | muted text | ink + underline | ring | tone | n/a | n/a |
| Hero primary | brand pill | darker | ring | pressed | n/a | `aria-busy` only if it submits |
| Hero secondary | ghost | tone | ring | tone | n/a | n/a |
| Teaser card | section 6 | section 6 | section 6 | section 6 | n/a | n/a |
| Scheme, language | sections 2, 3 | | | | | |

Anchor links smooth-scroll only if motion is allowed; the target takes focus via `tabindex=-1`.

### 9.2 Login
Landmarks: `main` with `<form aria-labelledby>` pointing at the h1. Watermark sits in a canvas corner outside the card.
Focus order: 1 skip link, 2 brand link, 3 language select, 4 scheme group, 5 email, 6 password, 7 show-password toggle (44 px, `aria-pressed`, does not submit), 8 submit, 9 "Forgot password" link (only if it exists in the product; otherwise skip), 10 "Create account / request access" link. No autofocus (keeps the page title audible). Visible `<label>`s; `autocomplete="email"` and `current-password`.

| Element | D | H | F | A | X | L | E |
|---|---|---|---|---|---|---|---|
| Email, password | hairline | stronger border | border + halo | n/a | n/a | readonly | error border, icon, message |
| Show-password | eye icon | tone | ring | tone | n/a | n/a | n/a |
| Submit | primary | darker | ring | pressed | n/a | `aria-busy`, fixed width | stays enabled for retry |
| Secondary links | link | underline thick | ring | tone | n/a | n/a | n/a |
| Form summary | absent | | | | | | `role="alert"`, focus to it or first field |

### 9.3 Dashboard shell (signed in)
Landmarks: `header` (banner) with brand and account trigger; `nav` labelled "Workspace" (existing sections plus Projects); `main`. Current item has `aria-current="page"` plus fill and weight (already in code).
Focus order: 1 skip link, 2 brand link, 3 nav items (Home, Profile, CV, Journal, Evolution, Projects), 4 account trigger then panel items when open (section 5), 5 main content in reading order. Alternative rejected: account trigger before nav (nav is the primary route; visual order on desktop puts header actions after it). On mobile the wrapped nav keeps the same order. The pending-suggestion marker keeps its sr-only count and stops pulsing under reduced motion (already in code).

| Element | D | H | F | A | X | L |
|---|---|---|---|---|---|---|
| Nav item | muted text | secondary tone | ring | tone | n/a | n/a |
| Nav item (current) | tinted fill, semibold | same | ring | same | n/a | n/a |
| Account trigger | ghost | tone | ring | tone | n/a | n/a |
| Account panel | closed | | | | | open: section 5 |
| Content area | cards | | | | | skeleton, `aria-busy` (section 8) |

Route change inside the workspace: focus moves to the page `h1` (`tabindex=-1`), presentation level only; leave as is if the app already does it.

### 9.4 Projects page
Landmarks: `main` with h1 "Projects"; list labelled by the h1.
Focus order: 1 skip link, 2 header (brand, nav, language, scheme), 3 project cards in DOM order (one stop each), 4 footer links. In the workspace shell, section 9.3 order applies.

| Element | D | H | F | A | X | L |
|---|---|---|---|---|---|---|
| Project card | section 6 | section 6 | section 6 | section 6 | n/a | n/a (static) |
| Empty state | sentence in card | n/a | n/a | n/a | n/a | n/a |

Each card reads title, domain, "(opens in a new tab)"; the list reads its count.

### 9.5 Switcher bar (prototype only)
Landmark: `<aside aria-label="Prototype controls">`, explicitly not part of the product. Holds hue radiogroup, scheme radiogroup, language select, screen selector, collapse button.
Focus order: bar is last in DOM (fixed visually at the bottom). Top of page: 1 skip to content, 2 skip to prototype controls. At the end: collapse button, hue radios (one stop), scheme radios (one stop), language select, screen selector. Collapse returns focus to the collapse button; Escape inside the bar collapses it and returns focus to that button.

| Element | D | H | F | A | S | X |
|---|---|---|---|---|---|---|
| Hue swatch | 44 px dot | 1 px ring preview | 2 px ring | scale 0.96 | check + 2 px ring | n/a |
| Scheme segment | section 2 | | | | | |
| Screen selector item | text | tone | ring | tone | `aria-current` | n/a |
| Collapse | icon button | tone | ring | tone | `aria-expanded` | n/a |

## 10. Motion tokens used above (names to be fixed by the design-system role)

`--dur-instant` 80 ms (press), `--dur-short` 160 ms (hover, colour, panel), `--dur-base` 240 ms (resolve, stagger), `--dur-long` 400 ms (page entry; the existing 1200 ms transition is not justified by any state here). Easing `cubic-bezier(0.2, 0, 0, 1)`. Stagger 40 ms per item, capped at 6. Reduced motion: all 0 ms except opacity at 100 ms.

## 11. Accessibility checklist (verify per screen)

- Landmarks: one banner, one main, labelled navs, contentinfo on public pages; prototype bar is a labelled `aside`.
- Names: every control named in the page language; icon-only controls (show-password, hue swatch, collapse) have names; `lang` per locale tree and per `<option>`; CV content carries `lang="en"` inside the es tree.
- Headings: one h1, no skipped levels.
- Targets: >= 44 x 44 px with >= 8 px gaps; check radio segments and swatches at 320 px.
- Contrast: text >= 4.5:1; UI parts and focus ring >= 3:1; both schemes and every offered hue; verified on composed backgrounds, including the worst pixel under the watermark (watermark outside text blocks or opacity capped).
- Focus: ring visible in every state table on both schemes; no trap; Escape closes panels and returns focus.
- Colour never the only cue: current nav, selected scheme, errors, selected hue each carry a shape, icon or weight.
- Reduced motion verified for skeleton, panel, hue re-tint, hover nudge.
- No layout shift (CLS 0): skeleton heights, reserved message slots, fixed-width loading buttons, fixed-size toggles before hydration.
- Reflow: usable at 320 px and 200% zoom without horizontal scroll.
- Forms: labels, `autocomplete`, `aria-invalid`, `aria-describedby`, error structure per section 7.
- External links: new-tab note in the name, `rel="noopener noreferrer"`.
- i18n: identical state tables and strings in en and es; new strings are additive keys.

## 12. Open items

1. Reconcile component names with `screens.md`.
2. Confirm the scheme group fits the public header at 320 px (fallback: 44 px button opening a three-option popover with the section 5 disclosure pattern).
3. Position of the Projects entry in the workspace nav (placed last here).
4. Check whether the app already moves focus to the h1 on workspace route changes.
5. The prototype shows the no-flash result but cannot prove the pre-paint script in the production export; the implementation chain must test hard reload in both schemes.
