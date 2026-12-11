// @vitest-environment node
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const source = readFileSync(path.resolve(import.meta.dirname, '../../app/globals.css'), 'utf8');
/** The stylesheet without comments, so prose cannot satisfy or break a rule. */
const css = source.replace(/\/\*[\s\S]*?\*\//g, '');

/** Every `--color-*: value;` declaration of the stylesheet, name to value. */
function colorTokens(): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const match of css.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)) {
    if (match[2] !== 'initial') tokens.set(match[1], match[2].trim().replace(/\s+/g, ' '));
  }
  return tokens;
}

describe('design tokens in app/globals.css', () => {
  const required = [
    'canvas',
    'surface',
    'surface-2',
    'ink',
    'ink-muted',
    'line',
    'line-strong',
    'action',
    'action-hover',
    'action-fg',
    'accent-text',
    'accent-fill',
    'accent-wash',
    'focus-ring',
    'evidence-text',
    'evidence-wash',
    'review-text',
    'review-wash',
    'success-text',
    'success-wash',
    'error-text',
    'error-wash',
  ];

  it('declares every required colour token', () => {
    const tokens = colorTokens();
    for (const name of required) expect(tokens.has(name), `--color-${name}`).toBe(true);
  });

  it('writes every colour as hsl() or a var() reference, never hex, rgb or named', () => {
    for (const [name, value] of colorTokens()) {
      const withoutHsl = value.replace(/hsl\([^()]*(\([^()]*\)[^()]*)*\)/g, 'H');
      const allowed = /^(H|var\(--[a-z0-9-]+\)|light-dark\(H, H\))$/;
      expect(withoutHsl, `--color-${name}: ${value}`).toMatch(allowed);
    }
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/\brgba?\(/);
  });

  it('keeps the operator neutrals at 10% saturation and the fixed lightness (light, dark)', () => {
    const tokens = colorTokens();
    const lightness = (l: number, d: number) =>
      `light-dark(hsl(var(--brand-h) 10% ${l}%), hsl(var(--brand-h) 10% ${d}%))`;
    expect(tokens.get('canvas')).toBe(lightness(96, 8));
    expect(tokens.get('surface')).toBe(lightness(92, 12));
    expect(tokens.get('surface-2')).toBe(lightness(88, 16));
    expect(tokens.get('ink')).toBe(lightness(8, 94));
  });

  it('sets the Ink Blue hue once and selects the scheme through data-scheme', () => {
    expect(css).toMatch(/--brand-h:\s*215;/);
    expect(css).toMatch(/\[data-scheme='light'\]\s*\{[^}]*color-scheme:\s*light/);
    expect(css).toMatch(/\[data-scheme='dark'\]\s*\{[^}]*color-scheme:\s*dark/);
    expect(css).toMatch(/@theme static/);
  });

  it('defines the motion tokens of the Settle language', () => {
    const expected: Record<string, string> = {
      'duration-instant': '90ms',
      'duration-short': '160ms',
      'duration-base': '240ms',
      'duration-long': '420ms',
      'duration-scheme': '200ms',
      'ease-standard': 'cubic-bezier(0.2, 0, 0, 1)',
      'ease-emphasized': 'cubic-bezier(0.16, 1, 0.3, 1)',
      'ease-exit': 'cubic-bezier(0.4, 0, 1, 1)',
      'stagger-step': '50ms',
      'stagger-max': '5',
      'enter-y': '8px',
    };
    for (const [name, value] of Object.entries(expected)) {
      expect(css, `--${name}`).toContain(`--${name}: ${value};`);
    }
  });

  it('drops offsets and shortens fades under prefers-reduced-motion', () => {
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(block).toContain('--enter-y: 0px;');
    expect(block).toContain('--duration-base: var(--duration-short);');
    expect(block).toContain('--stagger-step: 0ms;');
  });

  it('names the entrance animations and animates only opacity and transform', () => {
    expect(css).toContain(
      '--animate-card-in: card-in var(--duration-base) var(--ease-emphasized) both;',
    );
    expect(css).toContain(
      '--animate-hero-rise: hero-rise var(--duration-long) var(--ease-emphasized) both;',
    );
    for (const name of ['card-in', 'hero-rise']) {
      const body = css.match(new RegExp(`@keyframes ${name}\\s*\\{([\\s\\S]*?\\})\\s*\\}`))?.[1];
      expect(body, `@keyframes ${name}`).toBeDefined();
      const properties = [...(body ?? '').matchAll(/([a-z-]+):/g)].map((m) => m[1]);
      expect(new Set(properties)).toEqual(new Set(['opacity', 'transform']));
      expect(body).toContain('var(--enter-y)');
    }
  });

  it('has an opacity-only fade for reduced motion and keeps docs out of the class scan', () => {
    expect(css).toContain(
      '--animate-fade-in: fade-in var(--duration-short) var(--ease-standard) both;',
    );
    const body = css.match(/@keyframes fade-in\s*\{([\s\S]*?\})\s*\}/)?.[1] ?? '';
    expect(body).not.toContain('transform');
    expect(body).toContain('opacity');
    expect(css).toContain('@source not "../docs";');
  });

  it('has no hand-written .link class: links are utilities', () => {
    expect(css).not.toMatch(/\.link\b/);
  });
});
