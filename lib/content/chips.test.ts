import { describe, expect, it } from 'vitest';

import { getDictionary, locales } from '@/lib/i18n';

import { chipLabel, chipLabels } from './chips';
import { content } from './index';

describe('chipLabel', () => {
  it('shows a proper noun as is and resolves a term from stack.terms in the locale', () => {
    expect(chipLabel('Rust (Axum)', getDictionary('en'))).toBe('Rust (Axum)');
    expect(chipLabel({ term: 'multiAgent' }, getDictionary('en'))).toBe('Multi-agent');
    expect(chipLabel({ term: 'multiAgent' }, getDictionary('es'))).toBe('Multiagente');
  });

  it('resolves every chip of the projects and the stack groups, in every locale', () => {
    for (const locale of locales) {
      const t = getDictionary(locale);
      const chips = [
        ...content.projects.flatMap((p) => p.tech),
        ...content.stack.flatMap((g) => g.items),
      ];
      for (const label of chipLabels(chips, t)) {
        expect(label, locale).not.toBe('');
        expect(label).not.toMatch(/undefined/);
      }
    }
  });

  it('throws when a term has no dictionary entry, instead of rendering nothing', () => {
    expect(() => chipLabel({ term: 'nope' }, getDictionary('en'))).toThrow(/stack\.terms\.nope/);
  });
});
