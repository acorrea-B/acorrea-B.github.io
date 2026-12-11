# Design spec: portfolio site (binding)

This directory holds the operator-approved prototype specification, copied
byte for byte from the prototype backup. The files are the contract for the
implementation; do not edit them to fit the code, change the code instead.

## Provenance

- Prototype artifact: https://claude.ai/artifact/YQG9ow5hUhzjGzASGixU8F, version `1796951324-cdbb`.
- Operator approval: "Me gusta inicia la implementacion" (2026-12-10).
- Product brief: `product-brief:portfolio-site-build`, rev 1.

## Binding decisions

- Full name "Janier Alejandro Banguera Correa"; never "Alex".
- No watermark.
- Ink Blue, hue 215 in HSL (`data-hue="1"` in `tokens.css`; the file's own default is 165 and is not the shipped hue).
- Lucide icons, inline.
- Interactive, coloured timeline with expandable achievements and an "Expand all" control.
- Two education entries.
- Motion on load and on scroll, honouring reduced motion.
- Section order: Hero (with 3 stats), Experience, Projects, Stack, Education, About, Contact.
- Contact: email, LinkedIn, GitHub and Himalayas. Never a phone number.
- Availability line: "Open to remote roles".
- Where profile v1.10.0 and `copy.json` differ, profile v1.10.0 wins.

## What applies

| File | Applies |
|---|---|
| `tokens.css`, `tokens.md` | Yes. Comments that mention "the real app" are inherited from the other product and mean this site's `app/globals.css`. |
| `copy.json` | Yes, subject to the profile v1.10.0 rule above. |
| `motion.md` | Yes. |
| `interaction.md` | Sections 0-3, 6 and 11 only. Sections 4, 5, 7, 8 and 9 belong to the other product (profile-app) and are not applied. |
| `art-direction.md` | Yes. |
| `reference/` | Prototype reference only (`app.js`, `build.mjs`); read it, do not port it. `single.html` (the generated, self-contained prototype page) is not committed: it is regenerable from `build.mjs` and lives in the published artifact above. |

`screens.md` belongs to profile-app, is not copied and does not apply.

## Not to be ported

- Prototype-only copy keys: `pp.*`, `ph.note`, `bar.*`, `screen.*`, `motion.*`.
- The hash router.
- The in-state language switch (the site's own i18n applies).
