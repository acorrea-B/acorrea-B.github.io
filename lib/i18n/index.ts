import en from './en.json';
import es from './es.json';

/** Locales the site is published in; every visible string lives in a dictionary. */
export const locales = ['en', 'es'] as const;

export type Locale = (typeof locales)[number];

/** The dictionary shape is the English file: Spanish must match it key for key. */
export type Dictionary = typeof en;

export const defaultLocale: Locale = 'en';

const dictionaries: Record<Locale, Dictionary> = { en, es };

/** Narrows an untrusted route segment to a supported locale. */
export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Returns the dictionary of a locale. */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Lists every dotted key path of a dictionary, used to check en/es parity. */
export function keyPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}
