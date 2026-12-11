export { parseRich, RichTextError, type RichNode } from './rich';

/** Colour role of a timeline entry; maps to the tokens --color-{tone}-text and -wash. */
export type Tone = 'accent' | 'evidence' | 'review' | 'success';

export interface TimelineEntry {
  /** Dictionary path `timeline.<id>`. */
  readonly id: 1 | 2 | 3 | 4;
  readonly tone: Tone;
  /** Chips; proper nouns, never translated. */
  readonly tech: readonly string[];
  /** Count of dictionary keys `timeline.<id>.a<k>`, k = 1..achievements. */
  readonly achievements: number;
  /** Count of dictionary keys `timeline.<id>.st<k>`. */
  readonly stats: number;
}

/** A chip: a proper noun shown as is, or a translatable term resolved from `stack.terms.<term>`. */
export type Chip = string | { readonly term: string };

export interface Project {
  /** Dictionary path `projects.<id>`. */
  readonly id: 1 | 2;
  readonly tech: readonly Chip[];
  /** Null means no public link (renders `projects.nolink`). */
  readonly url: string | null;
}

export interface StackGroup {
  readonly id: 'g1' | 'g2' | 'g3' | 'g4' | 'g5';
  readonly items: readonly Chip[];
}

export interface ContactLink {
  readonly kind: 'linkedin' | 'github' | 'himalayas';
  readonly url: string;
}

export interface Content {
  readonly timeline: readonly [TimelineEntry, TimelineEntry, TimelineEntry, TimelineEntry];
  readonly projects: readonly [Project, Project];
  readonly stack: readonly [StackGroup, StackGroup, StackGroup, StackGroup, StackGroup];
  readonly contact: {
    readonly email: string;
    /** Exactly three links, in this order: linkedin, github, himalayas. */
    readonly links: readonly [ContactLink, ContactLink, ContactLink];
  };
  /** Root-relative path of a PDF under public/; null until the operator supplies it. */
  readonly cv: { readonly href: string } | null;
}

/**
 * Language-independent facts of the portfolio (portfolio-content-data@1.1.0). Everything a person
 * reads lives in the dictionaries; there is deliberately no phone field.
 */
export const content: Content = {
  timeline: [
    {
      id: 1,
      tone: 'accent',
      tech: [
        'Python',
        'Django',
        'AWS KMS',
        'Secrets Manager',
        'S3',
        'Kubernetes (EKS)',
        'Docker',
        'PCI DSS',
      ],
      achievements: 7,
      stats: 1,
    },
    {
      id: 2,
      tone: 'evidence',
      tech: [
        'Python',
        'AWS CDK',
        'ECS',
        'Lambda',
        'API Gateway',
        'S3',
        'SQS',
        'EventBridge',
        'Terraform',
        'PostgreSQL',
        'MongoDB',
        'Protobuf',
        'Adyen',
      ],
      achievements: 8,
      stats: 3,
    },
    {
      id: 3,
      tone: 'review',
      tech: [
        'Python',
        'Ruby',
        'PostgreSQL',
        'Oracle',
        'Pytest',
        'RSpec',
        'Jenkins',
        'GitHub Actions',
        'Mercado Pago',
      ],
      achievements: 5,
      stats: 1,
    },
    {
      id: 4,
      tone: 'success',
      tech: [
        'Python',
        'Django',
        'FastAPI',
        'Flask',
        'Java',
        'Vue.js',
        'AWS Lambda',
        'API Gateway',
        'DynamoDB',
        'EC2',
        'QLDB',
        'Cognito',
        'Rekognition',
        'S3',
        'SAM',
        'REST',
        'GraphQL',
      ],
      achievements: 5,
      stats: 1,
    },
  ],
  projects: [
    {
      id: 1,
      tech: [
        'Rust (Axum)',
        'Ollama',
        'Supabase',
        'Next.js',
        'Scaleway Functions',
        'Cloudflare',
        'GitHub Actions',
      ],
      url: 'https://profile.acorrea-b.com/',
    },
    {
      id: 2,
      tech: ['Go', { term: 'multiAgent' }, 'Claude Code', 'Codex', 'Gemini'],
      url: null,
    },
  ],
  stack: [
    { id: 'g1', items: ['Python', 'Django', 'FastAPI', 'Flask', 'REST', 'GraphQL'] },
    {
      id: 'g2',
      items: [
        'AWS Lambda',
        'API Gateway',
        'S3',
        'DynamoDB',
        'SQS',
        'EventBridge',
        'KMS',
        'AWS SAM',
        'CDK',
        'Terraform',
        'PostgreSQL',
        'MongoDB',
        'Docker',
        'Kubernetes (EKS)',
      ],
    },
    {
      id: 'g3',
      items: [
        'Pytest',
        'GitHub Actions',
        'Jenkins',
        { term: 'idempotency' },
        { term: 'webhooks' },
        { term: 'reconciliation' },
        'PCI DSS',
      ],
    },
    {
      id: 'g4',
      items: [{ term: 'aiHarnessEngineering' }, { term: 'llmAgents' }, { term: 'llmEvals' }],
    },
    { id: 'g5', items: ['Go', 'Rust', 'TypeScript'] },
  ],
  contact: {
    email: 'aljyque95@gmail.com',
    links: [
      {
        kind: 'linkedin',
        url: 'https://www.linkedin.com/in/janier-alejandro-banguera-correa-058665b1/',
      },
      { kind: 'github', url: 'https://github.com/acorrea-B' },
      { kind: 'himalayas', url: 'https://himalayas.app/@alejandrobcorrea' },
    ],
  },
  cv: null,
};
