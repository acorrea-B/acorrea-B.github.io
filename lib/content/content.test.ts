import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { getDictionary, keyPaths, locales, type Locale } from '@/lib/i18n';

import { content } from './index';
import { parseRich } from './rich';

const repo = path.resolve(import.meta.dirname, '..', '..');

/** Reads a dotted path out of a dictionary; undefined when absent. */
function at(dictionary: unknown, dotted: string): unknown {
  return dotted
    .split('.')
    .reduce<unknown>(
      (node, key) => (node as Record<string, unknown> | undefined)?.[key],
      dictionary,
    );
}

/** Every file under a directory, relative to the repository root. */
function walk(dir: string): string[] {
  return readdirSync(path.join(repo, dir)).flatMap((name) => {
    const rel = path.join(dir, name);
    return statSync(path.join(repo, rel)).isDirectory() ? walk(rel) : [rel];
  });
}

const sourceFiles = ['lib', 'app', 'components', 'e2e'].flatMap(walk);
const isTest = (file: string) => /\.(test|spec)\.tsx?$/.test(file);

/** Contract regex (portfolio-content-data section 5, test 5) plus the 3-3-2-2 grouping (CV-11). */
const phonePattern =
  /\+\d[\d\s().-]{7,}\d|\(\d{2,4}\)[\s.-]?\d{3,4}[\s.-]?\d{3,4}|\b3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b|\b\d{3}[\s.-]\d{3}[\s.-]\d{4}\b|\b\d{10,}\b|\btel:|\b\d{3}[\s.-]\d{3}[\s.-]\d{2}[\s.-]\d{2}\b/i;

/** The rich-text values of a locale: about.body and every timeline achievement. */
const richValues = (locale: Locale) => {
  const t = getDictionary(locale);
  const paths = ['about.body'];
  for (const entry of content.timeline) {
    for (let k = 1; k <= entry.achievements; k++) paths.push(`timeline.${entry.id}.a${k}`);
  }
  return paths.map((p) => ({ p, value: at(t, p) as string }));
};

describe('dictionary parity and counts (tests 1 and 2)', () => {
  it('keeps en and es on the same non-empty keys', () => {
    expect(keyPaths(getDictionary('es')).sort()).toEqual(keyPaths(getDictionary('en')).sort());
    for (const locale of locales) {
      for (const p of keyPaths(getDictionary(locale))) {
        expect(at(getDictionary(locale), p), `${locale}:${p}`).not.toBe('');
      }
    }
  });

  it('has exactly the achievement and stat keys the data module counts', () => {
    expect(content.timeline).toHaveLength(4);
    expect(content.stack).toHaveLength(5);
    for (const locale of locales) {
      const t = getDictionary(locale);
      for (const entry of content.timeline) {
        const keys = Object.keys(at(t, `timeline.${entry.id}`) as object);
        expect(keys.filter((k) => /^a\d+$/.test(k)).sort(), `${locale}:${entry.id}`).toEqual(
          Array.from({ length: entry.achievements }, (_, i) => `a${i + 1}`).sort(),
        );
        expect(keys.filter((k) => /^st\d+$/.test(k)).sort()).toEqual(
          Array.from({ length: entry.stats }, (_, i) => `st${i + 1}`).sort(),
        );
        for (const k of ['role', 'co', 'when', 'dur', 's']) expect(keys).toContain(k);
      }
      expect(Object.keys(t.hero.stat)).toHaveLength(3);
      for (const id of [1, 2]) {
        expect(at(t, `projects.${id}.t`)).toBeTruthy();
        expect(at(t, `education.${id}.t`)).toBeTruthy();
      }
      for (const group of content.stack) expect(at(t, `stack.${group.id}`)).toBeTruthy();
    }
  });
});

describe('tones (test 3)', () => {
  it('uses accent, evidence, review, success in that order', () => {
    expect(content.timeline.map((e) => e.tone)).toEqual([
      'accent',
      'evidence',
      'review',
      'success',
    ]);
    expect(content.timeline.map((e) => e.id)).toEqual([1, 2, 3, 4]);
  });
});

describe('no Alex (test 4)', () => {
  it('keeps the full name and no "Alex" in dictionaries or data', () => {
    for (const locale of locales) {
      expect(getDictionary(locale).hero.name).toBe('Janier Alejandro Banguera Correa');
      expect(JSON.stringify(getDictionary(locale))).not.toMatch(/\bAlex\b/i);
    }
    expect(JSON.stringify(content)).not.toMatch(/\bAlex\b/i);
  });
});

describe('no phone (test 5)', () => {
  it('has no phone-like key in data or dictionaries', () => {
    const keys = [
      ...keyPaths(content),
      ...locales.flatMap((l) => keyPaths(getDictionary(l))),
    ].flatMap((p) => p.split('.'));
    expect(keys.filter((k) => /^(phone|tel|telephone|mobile|whatsapp)$/i.test(k))).toEqual([]);
  });

  it('has no phone-like value in data or dictionaries', () => {
    const values = [
      ...keyPaths(content).map((p) => String(at(content, p))),
      ...locales.flatMap((l) =>
        keyPaths(getDictionary(l)).map((p) => String(at(getDictionary(l), p))),
      ),
    ];
    expect(values.filter((v) => phonePattern.test(v))).toEqual([]);
  });

  it('flags every phone shape it must catch', () => {
    for (const sample of [
      '+57 300 123 4567',
      '(602) 555-1234',
      '300 123 4567',
      '3001234567',
      'tel:+573001234567',
      '300 123 45 67',
    ]) {
      expect(phonePattern.test(sample), sample).toBe(true);
    }
  });
});

describe('email only in the data module (test 6)', () => {
  it('occurs in exactly one source file, lib/content/index.ts', () => {
    const email = content.contact.email;
    const hits = sourceFiles.filter((f) =>
      readFileSync(path.join(repo, f), 'utf8').includes(email),
    );
    expect(hits).toHaveLength(1);
    expect(hits).toEqual(['lib/content/index.ts']);
  });
});

describe('public files (tests 5 and 6 extended to public/)', () => {
  // Everything under public/ ships as is; binary assets are skipped, text files are scanned.
  const publicText = walk('public')
    .filter((f) => !/\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|pdf)$/i.test(f))
    .map((f) => ({ f, text: readFileSync(path.join(repo, f), 'utf8') }));

  /** The email, or anything shaped like one, in any form: public/ carries no email at all. */
  const anyEmail = (text: string) =>
    text.includes(content.contact.email) || /[\w.+-]+@[\w-]+\.[\w.]+/.test(text);

  it('contains no phone-like value in any public text file', () => {
    expect(publicText.filter(({ text }) => phonePattern.test(text)).map(({ f }) => f)).toEqual([]);
  });

  it('contains no email in any public text file', () => {
    expect(publicText.filter(({ text }) => anyEmail(text)).map(({ f }) => f)).toEqual([]);
  });

  it('flags a bare email, a mailto link and a phone in a public file', () => {
    const email = content.contact.email;
    expect(anyEmail(`<p>write to ${email}</p>`)).toBe(true);
    expect(anyEmail(`<a href="mailto:${email}">write</a>`)).toBe(true);
    expect(anyEmail('<p>someone@example.org</p>')).toBe(true);
    expect(anyEmail('<a href="https://himalayas.app/@alejandrobcorrea">x</a>')).toBe(false);
    expect(phonePattern.test('<p>call 300 123 45 67</p>')).toBe(true);
  });
});

describe('rich text (test 7)', () => {
  it('parses every rich value, with equal pill counts across locales and no angle brackets', () => {
    const en = richValues('en');
    const es = richValues('es');
    expect(en.map((r) => r.p)).toEqual(es.map((r) => r.p));
    const pills = (v: string) => parseRich(v).filter((n) => n.kind === 'pill').length;
    en.forEach((r, i) => {
      expect(pills(r.value), r.p).toBe(pills(es[i]!.value));
      expect(r.value + es[i]!.value).not.toMatch(/[<>]/);
    });
  });

  it('uses dangerouslySetInnerHTML only where it is allowed', () => {
    // layout.tsx inlines the pre-paint scheme script (a constant, never dictionary text).
    const allowed = new Set(['app/[lang]/layout.tsx', 'components/json-ld.tsx']);
    const hits = sourceFiles
      .filter((f) => !isTest(f) && /\.tsx?$/.test(f))
      .filter((f) => readFileSync(path.join(repo, f), 'utf8').includes('dangerouslySetInnerHTML'));
    expect(hits.filter((f) => !allowed.has(f))).toEqual([]);
  });
});

describe('links (test 8)', () => {
  it('has the exact project and contact links', () => {
    expect(content.projects[0].url).toBe('https://profile.acorrea-b.com/');
    expect(content.projects[1].url).toBeNull();
    expect(content.contact.links).toEqual([
      {
        kind: 'linkedin',
        url: 'https://www.linkedin.com/in/janier-alejandro-banguera-correa-058665b1/',
      },
      { kind: 'github', url: 'https://github.com/acorrea-B' },
      { kind: 'himalayas', url: 'https://himalayas.app/@alejandrobcorrea' },
    ]);
    for (const link of content.contact.links) expect(new URL(link.url).protocol).toBe('https:');
  });

  it('keeps cv null until the operator supplies a PDF, then requires a real public file', () => {
    expect(content.cv).toBeNull();
    if (content.cv === null) return;
    expect(content.cv.href).toMatch(/^\/[\w\-./]+\.pdf$/);
    expect(() => statSync(path.join(repo, 'public', content.cv!.href))).not.toThrow();
  });
});

describe('terms (test 9)', () => {
  it('resolves every term chip, and es differs from en except two terms', () => {
    const terms = [
      ...content.projects.flatMap((p) => p.tech),
      ...content.stack.flatMap((g) => g.items),
    ]
      .filter((c): c is { term: string } => typeof c !== 'string')
      .map((c) => c.term);
    expect(new Set(terms)).toEqual(
      new Set([
        'multiAgent',
        'idempotency',
        'webhooks',
        'reconciliation',
        'aiHarnessEngineering',
        'llmAgents',
        'llmEvals',
      ]),
    );
    for (const term of terms) {
      const en = at(getDictionary('en'), `stack.terms.${term}`);
      const es = at(getDictionary('es'), `stack.terms.${term}`);
      expect(en, term).toBeTruthy();
      expect(es, term).toBeTruthy();
      if (!['aiHarnessEngineering', 'webhooks'].includes(term)) expect(es, term).not.toBe(en);
    }
  });
});

describe('footer (test 10)', () => {
  it('carries {year} exactly once and no hard-coded year in source', () => {
    for (const locale of locales) {
      expect(getDictionary(locale).footer.copy.split('{year}')).toHaveLength(2);
      expect(JSON.stringify(getDictionary(locale))).not.toMatch(/©\s*2026/);
    }
    const hits = sourceFiles
      .filter((f) => !isTest(f) && /\.tsx?$/.test(f))
      .filter((f) => /©\s*2026/.test(readFileSync(path.join(repo, f), 'utf8')));
    expect(hits).toEqual([]);
  });
});
