import { chipLabels } from '@/lib/content/chips';
import { content, type StackGroup } from '@/lib/content';
import { getDictionary, type Locale } from '@/lib/i18n';

import { Icon, type IconName } from './icon';
import { Reveal } from './reveal';
import { Section } from './section';

/** Icon and grid span of each group (six columns on md and up: three rows of 2, then 3 + 3). */
const groups = {
  g1: { icon: 'code-xml', span: 'md:col-span-2' },
  g2: { icon: 'cloud', span: 'md:col-span-2' },
  g3: { icon: 'shield-check', span: 'md:col-span-2' },
  g4: { icon: 'cpu', span: 'md:col-span-3' },
  g5: { icon: 'folder-git-2', span: 'md:col-span-3' },
} as const satisfies Record<StackGroup['id'], { icon: IconName; span: string }>;

/** Stack section (#stack): five groups of chips; translatable terms come from stack.terms. */
export function Stack({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <Section id="stack" icon="layers" eyebrowText={t.stack.eyebrow} title={t.stack.title}>
      <div className="mt-24 grid grid-cols-1 gap-24 md:grid-cols-6">
        {content.stack.map((group, index) => (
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
