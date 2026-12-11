import { describe, expect, it } from 'vitest';

import { defaultLocale, getDictionary, isLocale, keyPaths, locales } from './index';

describe('i18n dictionaries', () => {
  it('keeps the en and es dictionaries on the same keys', () => {
    expect(keyPaths(getDictionary('es')).sort()).toEqual(keyPaths(getDictionary('en')).sort());
  });

  it('has no empty string in any locale', () => {
    for (const locale of locales) {
      const dictionary = getDictionary(locale);
      for (const path of keyPaths(dictionary)) {
        const text = path
          .split('.')
          .reduce<unknown>((node, key) => (node as never)[key], dictionary);
        expect(text, `${locale}:${path}`).not.toBe('');
      }
    }
  });

  it('narrows route segments to supported locales only', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('es')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(defaultLocale).toBe('en');
  });

  it('describes a leaf as its own path and an empty object as no keys', () => {
    expect(keyPaths('x', 'a.b')).toEqual(['a.b']);
    expect(keyPaths({})).toEqual([]);
  });
});
