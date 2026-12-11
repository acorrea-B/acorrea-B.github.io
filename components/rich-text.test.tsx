import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { RichText } from './rich-text';

describe('RichText', () => {
  it('renders text nodes and styled pills as React elements, escaping everything', () => {
    const markup = renderToStaticMarkup(
      <RichText
        nodes={[
          { kind: 'text', text: 'Reached ' },
          { kind: 'pill', text: '10M+ users <b>' },
          { kind: 'text', text: ' in Mexico.' },
        ]}
      />,
    );
    const host = document.createElement('div');
    host.innerHTML = markup;

    expect(host.textContent).toBe('Reached 10M+ users <b> in Mexico.');
    expect(host.querySelectorAll('b')).toHaveLength(0);
    const pills = host.querySelectorAll('[data-pill]');
    expect(pills).toHaveLength(1);
    expect(pills[0]?.textContent).toBe('10M+ users <b>');
  });
});
