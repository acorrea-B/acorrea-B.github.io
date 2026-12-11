/**
 * Shared Tailwind class strings for controls, written out in full so the compiler sees every
 * utility. Colours come from the tokens; nothing here is a raw value.
 */

/** Visible keyboard focus: 2px accent ring with a 2px offset, in both schemes. */
export const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring';

/** Small uppercase label above a section title. */
export const eyebrow =
  'inline-flex items-center gap-8 text-label font-medium uppercase tracking-[0.1em] text-ink-muted';

/** Pill button base: 44px target, medium weight, colour transition on state change. */
const button = `inline-flex min-h-44 items-center justify-center gap-8 rounded-buttons px-24 text-body-md font-medium transition-colors duration-(--duration-short) ease-(--ease-standard) ${focusRing}`;

/** Primary action: solid brand fill under the on-fill text colour. */
export const buttonPrimary = `${button} bg-action text-action-fg hover:bg-action-hover`;

/** Secondary action: hairline-bounded pill, tone step on hover. */
export const buttonGhost = `${button} border border-line-strong text-ink hover:bg-surface-2`;
