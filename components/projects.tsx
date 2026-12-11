import { chipLabels } from '@/lib/content/chips';
import { content, type Project } from '@/lib/content';
import { getDictionary, type Dictionary, type Locale } from '@/lib/i18n';

import { Icon } from './icon';
import { Reveal } from './reveal';
import { Section } from './section';
import { focusRing } from './styles';

const cardClasses = 'rounded-cards border border-line bg-surface p-24 max-sm:p-16';

/** Title, status and date, summary, tech chips: the body shared by linked and unlinked cards. */
function ProjectBody({ project, t }: { project: Project; t: Dictionary }) {
  const text = t.projects[project.id];
  return (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-x-12 gap-y-4">
        <h3
          id={`project-${project.id}-title`}
          className="font-serif text-subheading font-semibold tracking-[-0.01em]"
        >
          {text.t}
        </h3>
        <span className="inline-flex items-center gap-8 rounded-tags bg-success-wash px-12 py-4 text-label font-medium text-success-text">
          <Icon name="circle-check" />
          <span>{text.status}</span>
        </span>
        <span className="text-meta text-ink-muted">{text.when}</span>
      </div>
      <p className="mt-8 text-body-md text-ink-muted">{text.b}</p>
      <ul className="mt-16 flex flex-wrap gap-8">
        {chipLabels(project.tech, t).map((label, index) => (
          <li
            key={`${index}-${label}`}
            className="rounded-tags bg-surface-2 px-12 py-4 text-meta font-medium"
          >
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Projects section (#projects): one card per project and a dashed "More soon" card. A project
 * with a public URL is a single link (one tab stop, no nested interactives) whose name is
 * "title, domain" plus a visually hidden "opens in a new tab"; one without shows "No public link".
 */
export function Projects({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);

  return (
    <Section
      id="projects"
      icon="folder-git-2"
      eyebrowText={t.projects.selected.eyebrow}
      title={t.projects.selected.title}
    >
      <ul
        aria-label={t.nav.projects}
        className="mt-24 grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-24"
      >
        {content.projects.map((project, index) => (
          <Reveal key={project.id} as="li" index={index}>
            <div data-project className="h-full">
              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-labelledby={`project-${project.id}-title project-${project.id}-host project-${project.id}-new`}
                  className={`flex h-full items-start gap-24 hover:bg-surface-2 max-sm:gap-16 ${cardClasses} ${focusRing}`}
                >
                  <div className="flex min-w-0 flex-1 flex-col self-stretch">
                    <ProjectBody project={project} t={t} />
                    <p className="mt-16 flex items-center gap-8 break-all font-mono text-meta text-ink">
                      <span className="text-ink-muted">
                        <Icon name="globe" />
                      </span>
                      <span id={`project-${project.id}-host`}>{new URL(project.url).host}</span>
                      <span id={`project-${project.id}-new`} className="sr-only">
                        {t.projects.newtab}
                      </span>
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="inline-flex size-44 shrink-0 items-center justify-center rounded-full border border-line-strong text-accent-text"
                  >
                    <Icon name="external-link" size={20} />
                  </span>
                </a>
              ) : (
                <div className={`flex h-full flex-col ${cardClasses}`}>
                  <ProjectBody project={project} t={t} />
                  <p className="mt-16 flex items-center gap-8 text-meta text-ink-muted">
                    <Icon name="lock" />
                    <span>{t.projects.nolink}</span>
                  </p>
                </div>
              )}
            </div>
          </Reveal>
        ))}
        <Reveal as="li" index={content.projects.length} className="lg:col-span-2">
          <div
            data-project-soon
            className="rounded-cards border border-dashed border-line-strong p-24 max-sm:p-16"
          >
            <p className="flex items-center gap-8 font-serif text-subheading font-semibold text-ink-muted">
              <Icon name="list-plus" size={20} />
              <span>{t.projects.soon.t}</span>
            </p>
            <p className="mt-4 text-body-md text-ink-muted">{t.projects.soon.b}</p>
          </div>
        </Reveal>
      </ul>
    </Section>
  );
}
