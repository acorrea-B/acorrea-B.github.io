import { chipLabels } from '@/lib/content/chips';
import { content, type StackGroup } from '@/lib/content';
import { getDictionary, type Locale } from '@/lib/i18n';

import { Icon, type IconName } from './icon';
import { Reveal } from './reveal';
import { Section } from './section';

/** Placement order: Cloud first (the tall card), then Backend and Quality (row 1), AI and Personal (row 2). */
const order: readonly StackGroup['id'][] = ['g2', 'g1', 'g3', 'g4', 'g5'];

/**
 * Icon and grid span of each group. Two columns from md (Cloud takes the full first row), then a
 * symmetric bento from lg: three columns, two rows, Cloud spanning both rows of the first column.
 */
const groups = {
  g1: { icon: 'code-xml', span: '' },
  g2: { icon: 'cloud', span: 'md:col-span-2 lg:col-span-1 lg:row-span-2' },
  g3: { icon: 'shield-check', span: '' },
  g4: { icon: 'cpu', span: '' },
  g5: { icon: 'folder-git-2', span: '' },
} as const satisfies Record<StackGroup['id'], { icon: IconName; span: string }>;

/** Stack section (#stack): five groups of chips; translatable terms come from stack.terms. */
export function Stack({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <Section id="stack" icon="layers" eyebrowText={t.stack.eyebrow} title={t.stack.title}>
      <div className="mt-24 grid grid-cols-1 gap-24 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
        {[...content.stack]
          .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
          .map((group, index) => (
            <Reveal key={group.id} index={index} className={groups[group.id].span}>
              <div
                data-stack-group
                className="h-full rounded-cards border border-line bg-surface p-24 max-sm:p-16"
              >
                <h3 className="mb-16 flex items-center gap-8 text-title-sm font-semibold">
                  <span className="inline-flex size-32 items-center justify-center rounded-full bg-accent-wash text-accent-text">
                    <Icon name={groups[group.id].icon} />
                  </span>
                  <span>{t.stack[group.id]}</span>
                </h3>
                <ul className="flex flex-wrap gap-8">
                  {chipLabels(group.items, t).map((label, index) => (
                    <li
                      key={`${index}-${label}`}
                      className="rounded-tags bg-surface-2 px-12 py-4 text-meta font-medium"
                    >
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
      </div>
    </Section>
  );
}
