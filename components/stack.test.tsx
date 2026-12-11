import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { chipLabels } from '@/lib/content/chips';
import { content } from '@/lib/content';
import { getDictionary, locales } from '@/lib/i18n';

import { Stack } from './stack';

const render = (lang: (typeof locales)[number]) => {
  const host = document.createElement('div');
  host.innerHTML = renderToStaticMarkup(<Stack lang={lang} />);
  return host;
};

describe('Stack', () => {
  for (const lang of locales) {
    it(`renders the ${lang} section with its anchor and the five groups`, () => {
      const t = getDictionary(lang);
      const host = render(lang);
      const section = host.querySelector('section');
      expect(section?.id).toBe('stack');
      expect(section?.getAttribute('aria-labelledby')).toBe(host.querySelector('h2')?.id);
      expect(host.querySelector('h2')?.textContent).toBe(t.stack.title);
      expect(host.textContent).toContain(t.stack.eyebrow);

      // Bento placement order: Cloud (the tall card), Backend, Quality, AI, Personal.
      const placed = (['g2', 'g1', 'g3', 'g4', 'g5'] as const).map((id) =>
        content.stack.find((g) => g.id === id)!,
      );
      const groups = [...host.querySelectorAll('[data-stack-group]')];
      expect(groups.map((g) => g.querySelector('h3')?.textContent)).toEqual(
        placed.map((g) => t.stack[g.id]),
      );
      groups.forEach((group, index) => {
        const chips = [...group.querySelectorAll('ul > li')].map((li) => li.textContent);
        expect(chips).toEqual(chipLabels(placed[index]!.items, t));
      });
    });
  }

  it('shows the translated terms and keeps the current Spanish wording', () => {
    expect(render('en').textContent).toContain('Idempotency');
    const es = render('es');
    for (const term of [
      'Idempotencia',
      'Webhooks',
      'Conciliación',
      'Agentes LLM',
      'Evals de LLM',
    ]) {
      expect(es.textContent, term).toContain(term);
    }
    expect(es.textContent).toContain('AI harness engineering');
  });

  it('keeps every icon decorative', () => {
    for (const svg of render('en').querySelectorAll('svg')) {
      expect(svg.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
