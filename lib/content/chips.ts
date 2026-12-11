import type { Dictionary } from '@/lib/i18n';

import type { Chip } from './index';

/**
 * Text of a chip: a proper noun is shown as is, a `{ term }` is resolved from `stack.terms.<term>`
 * in the locale's dictionary. An unknown term throws, so a typo fails the build instead of
 * rendering an empty chip.
 */
export function chipLabel(chip: Chip, dictionary: Dictionary): string {
  if (typeof chip === 'string') return chip;
  const terms: Record<string, string | undefined> = dictionary.stack.terms;
  const label = terms[chip.term];
  if (label === undefined) throw new Error(`missing dictionary key stack.terms.${chip.term}`);
  return label;
}

/** Labels of a chip list, in order. */
export function chipLabels(chips: readonly Chip[], dictionary: Dictionary): string[] {
  return chips.map((chip) => chipLabel(chip, dictionary));
}
