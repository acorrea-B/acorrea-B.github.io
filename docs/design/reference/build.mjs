// Generates dist/index.html (+ per-screen entry pages) and dist/single.html (fully self-contained).
// Class names are written out in full here so Tailwind v4 can see them.
// Icons: Lucide (https://lucide.dev), ISC License, inline path data copied locally, no remote fetch.
import { readFileSync, writeFileSync } from "node:fs";

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";
const BTN = `inline-flex min-h-44 items-center justify-center gap-8 rounded-buttons px-24 text-body-md font-medium transition-colors duration-(--duration-short) ${FOCUS}`;
const PRIMARY = `${BTN} bg-action text-action-fg hover:bg-action-hover disabled:opacity-80`;
const GHOST = `${BTN} border border-line-strong text-ink hover:bg-surface-2`;
const LINK = `inline-flex min-h-44 items-center gap-8 text-body-md font-medium text-accent-text underline-offset-4 hover:underline ${FOCUS}`;
const EYEBROW = "inline-flex items-center gap-8 text-label font-medium uppercase tracking-[0.1em] text-ink-muted";
const SEG = "inline-flex items-center gap-4 rounded-buttons border border-line-strong p-4";
const SEGBTN = `inline-flex min-h-32 min-w-32 items-center justify-center gap-8 rounded-buttons px-12 text-meta font-medium text-ink-muted transition-colors duration-(--duration-short) hover:text-ink aria-checked:bg-action aria-checked:text-action-fg ${FOCUS}`;
const PAGE = "mx-auto w-full max-w-page px-24 max-sm:px-16";
const CARD = "rounded-cards border border-line bg-surface p-24";
const PHX = "underline decoration-dotted decoration-1 decoration-ink-muted underline-offset-4";
const PILL = "mx-4 inline-flex rounded-tags bg-accent-wash px-8 text-label font-semibold text-accent-text";
const SEC = `${PAGE} pb-section max-md:pb-64 max-sm:pb-48 scroll-mt-24`;
const H2 = "mt-8 font-serif text-heading-sm font-semibold max-sm:text-subheading";

// ---- Lucide icons (24 viewBox, stroke 1.75) ----
const ICONS = {
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  "external-link": '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  "file-down": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>',
  briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  "folder-git-2": '<path d="M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v5"/><circle cx="13" cy="12" r="2"/><path d="M18 19c-2.8 0-5-2.2-5-5v8"/><circle cx="20" cy="19" r="2"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  "graduation-cap": '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  "building-2": '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4M10 10h4M10 14h4M10 18h4"/>',
  "map-pin": '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  languages: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "code-xml": '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  "shield-check": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  "credit-card": '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  "list-plus": '<path d="M11 12H3M16 6H3M16 18H3M18 9v6M21 12h-6"/>',
  "chevrons-down-up": '<path d="m7 20 5-5 5 5"/><path d="m7 4 5 5 5-5"/>',
  "chevrons-up-down": '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',
};
const ic = (name, size = 16, extra = "") =>
  `<svg aria-hidden="true" focusable="false" class="size-${size} shrink-0 ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;

const rise = (i) => `animate-hero-rise [animation-delay:calc(var(--stagger-step)*min(var(--i),var(--stagger-max)))]" style="--i:${i}`;
const rv = (i = 0) => `data-reveal" style="--i:${i}`; // scroll-reveal, closes the class attribute like rise()

function seg(kind, values, labelFn, lead) {
  return `<div class="${SEG}" role="radiogroup" aria-label="${kind}" data-i18n-attr="aria-label:${kind}.label">${lead ? `<span class="pl-8 text-ink-muted">${ic(lead, 16)}</span>` : ""}${values
    .map((v) => `<button type="button" role="radio" aria-checked="false" data-switch="${kind}" data-value="${v}" class="${SEGBTN}"${kind === "scheme" ? ` data-i18n-attr="aria-label:scheme.${v}"` : ""}>${labelFn(v)}</button>`)
    .join("")}</div>`;
}
const SCHEME_ICON = { system: "monitor", light: "sun", dark: "moon" };
const schemeSeg = () => seg("scheme", ["system", "light", "dark"], (v) => ic(SCHEME_ICON[v], 16));
const langSeg = () => seg("lang", ["en", "es"], (v) => v.toUpperCase(), "languages");

const NAVLINK = `inline-flex min-h-44 items-center gap-8 rounded-buttons px-12 text-body-md text-ink-muted transition-colors duration-(--duration-short) hover:text-ink ${FOCUS}`;
const nav = (icon, href, key, label) => `<a href="${href}" class="${NAVLINK}">${ic(icon, 16)}<span class="max-md:sr-only" data-i18n="${key}">${label}</span></a>`;

const header = () => `
<header class="border-b border-line">
  <div class="${PAGE} flex flex-wrap items-center justify-between gap-x-24 gap-y-8 py-12">
    <a href="#/" class="inline-flex min-h-44 items-center rounded-buttons text-ink ${FOCUS}"><span class="font-serif text-title-sm font-semibold tracking-[-0.01em]" data-i18n="brand.name">Janier Alejandro Banguera Correa</span></a>
    <nav aria-label="Main" data-i18n-attr="aria-label:nav.label" class="flex flex-wrap items-center gap-x-4 gap-y-4">
      ${nav("briefcase", "#experience", "nav.experience", "Experience")}
      ${nav("folder-git-2", "#projects", "nav.projects", "Projects")}
      ${nav("layers", "#stack", "nav.stack", "Stack")}
      ${nav("graduation-cap", "#education", "nav.education", "Education")}
      ${nav("send", "#contact", "nav.contact", "Contact")}
      <span class="flex flex-wrap items-center gap-8 md:ml-8">${langSeg()}${schemeSeg()}</span>
    </nav>
  </div>
</header>`;

const footer = `
<footer class="border-t border-line">
  <div class="${PAGE} flex flex-wrap items-center justify-between gap-16 py-32 text-meta text-ink-muted">
    <p data-i18n="footer.copy">© 2026 Janier Alejandro Banguera Correa</p>
    <div class="flex flex-wrap items-center gap-x-24 gap-y-8">
      <a href="https://acorrea-b.com" class="inline-flex items-center gap-8 font-mono underline-offset-4 hover:text-ink hover:underline">${ic("globe", 16)}acorrea-b.com</a>
      <a href="#/projects" class="inline-flex items-center gap-8 underline-offset-4 hover:text-ink hover:underline">${ic("folder-git-2", 16)}<span data-i18n="nav.projects">Projects</span></a>
      <a href="#contact" class="inline-flex items-center gap-8 underline-offset-4 hover:text-ink hover:underline">${ic("send", 16)}<span data-i18n="nav.contact">Contact</span></a>
    </div>
  </div>
</footer>`;

const secHead = (icon, eyebrowKey, titleKey, eyebrow, title) =>
  `<p class="${EYEBROW}">${ic(icon, 16, "text-accent-text")}<span data-i18n="${eyebrowKey}">${eyebrow}</span></p><h2 class="${H2}" data-i18n="${titleKey}">${title}</h2>`;

const chip = (label, key, tone = "bg-surface-2 text-ink") => `<li class="rounded-tags px-12 py-4 text-meta font-medium ${tone}"><span ${key ? `data-i18n="${key}"` : ""}>${label}</span></li>`;
const chips = (arr, tone) => `<ul class="flex flex-wrap gap-8">${arr.map((c) => chip(c, "", tone)).join("")}</ul>`;

// ---- Projects ----
const PROJECTS = [
  { n: 1, chips: ["Rust (Axum)", "Ollama", "Supabase", "Next.js", "Scaleway Functions", "Cloudflare", "GitHub Actions"], url: "https://profile.acorrea-b.com/", domain: "profile.acorrea-b.com" },
  { n: 2, chips: ["Go", "Multi-agent", "Claude Code", "Codex", "Gemini"], url: null },
];
const projectRow = (p, i) => `
<li class="lift flex items-center gap-24 rounded-cards border border-line bg-surface p-24 hover:bg-surface-2 max-sm:gap-16 max-sm:p-16" data-reveal style="--i:${i}">
  <div class="min-w-0 flex-1">
    <div class="flex flex-wrap items-center gap-x-12 gap-y-4">
      <h3 class="font-serif text-subheading font-semibold tracking-[-0.01em]" data-i18n="project.${p.n}.t"></h3>
      <span class="inline-flex items-center gap-8 rounded-tags bg-success-wash px-12 py-4 text-label font-medium text-success-text">${ic("circle-check", 16)}<span data-i18n="project.${p.n}.status"></span></span>
      <span class="text-meta text-ink-muted" data-i18n="project.${p.n}.when"></span>
    </div>
    <p class="mt-8 max-w-[62ch] text-body-md text-ink-muted" data-i18n="project.${p.n}.b"></p>
    <div class="mt-16">${chips(p.chips)}</div>
    ${p.url ? `<p class="mt-16 flex items-center gap-8 break-all font-mono text-meta text-ink">${ic("globe", 16, "text-ink-muted")}${p.domain}</p>` : `<p class="mt-16 flex items-center gap-8 text-meta text-ink-muted">${ic("lock", 16)}<span data-i18n="project.nolink"></span></p>`}
  </div>
  ${p.url ? `<a href="${p.url}" target="_blank" rel="noopener noreferrer" class="inline-flex size-44 shrink-0 items-center justify-center rounded-full border border-line-strong text-accent-text transition-colors duration-(--duration-short) hover:bg-action hover:text-action-fg ${FOCUS}">${ic("external-link", 20)}<span class="sr-only"><span data-i18n="project.visit">Visit</span> ${p.domain} <span data-i18n="project.newtab"></span></span></a>` : ""}
</li>`;
const projectRows = PROJECTS.map(projectRow).join("");
const soonRow = `
<li class="rounded-cards border border-dashed border-line-strong p-24 max-sm:p-16" data-reveal style="--i:2">
  <p class="flex items-center gap-8 font-serif text-subheading font-semibold text-ink-muted">${ic("list-plus", 20)}<span data-i18n="project.soon.t">More soon</span></p>
  <p class="mt-4 text-body-md text-ink-muted" data-i18n="project.soon.b"></p>
</li>`;

// ---- Experience ----
const cap = (n, icon, i) => `
<li class="lift rounded-feature-card border border-line bg-surface p-24" data-reveal style="--i:${i}">
  <span class="inline-flex size-44 items-center justify-center rounded-full bg-accent-wash text-accent-text">${ic(icon, 20)}</span>
  <h3 class="mt-16 text-title-sm font-semibold" data-i18n="exp.${n}.t"></h3>
  <p class="mt-8 text-body-md text-ink-muted" data-i18n="exp.${n}.b"></p>
</li>`;

const T = (n, ach, stats, chip, node, co, chipList) => ({ n, ach, stats, chips: chipList, node, chip, co });
const TL = [
  T(1, 7, 1, "bg-accent-wash text-accent-text", "bg-accent-wash text-accent-text", "text-accent-text", ["Python", "Django", "AWS KMS", "Secrets Manager", "S3", "Kubernetes (EKS)", "Docker", "PCI DSS"]),
  T(2, 8, 3, "bg-evidence-wash text-evidence-text", "bg-evidence-wash text-evidence-text", "text-evidence-text", ["Python", "AWS CDK", "ECS", "Lambda", "API Gateway", "S3", "SQS", "EventBridge", "Terraform", "PostgreSQL", "MongoDB", "Protobuf", "Adyen"]),
  T(3, 5, 1, "bg-review-wash text-review-text", "bg-review-wash text-review-text", "text-review-text", ["Python", "Ruby", "PostgreSQL", "Oracle", "Pytest", "RSpec", "Jenkins", "GitHub Actions", "Mercado Pago"]),
  T(4, 5, 1, "bg-success-wash text-success-text", "bg-success-wash text-success-text", "text-success-text", ["Python", "Django", "FastAPI", "Flask", "Java", "Vue.js", "AWS Lambda", "API Gateway", "DynamoDB", "EC2", "QLDB", "Cognito", "Rekognition", "S3", "SAM", "REST", "GraphQL"]),
];
const tlItem = (t, idx) => `
<li class="relative pb-24 pl-72 max-sm:pl-56" data-tl-item data-reveal style="--i:${idx}">
  <span class="absolute left-0 top-0 inline-flex size-44 items-center justify-center rounded-full ring-4 ring-canvas ${t.node}">${ic("building-2", 20)}</span>
  <div class="lift rounded-cards border border-line bg-surface">
    <h3>
      <button type="button" id="tl-b-${t.n}" aria-expanded="true" aria-controls="tl-p-${t.n}" class="group flex w-full items-start justify-between gap-16 rounded-cards p-20 text-left ${FOCUS} max-sm:p-16">
        <span class="block min-w-0">
          <span class="block"><span class="font-semibold" data-i18n="tl.${t.n}.role">Python Engineer</span><span class="text-ink-muted"> · </span><span class="font-semibold ${t.co}" data-i18n="tl.${t.n}.co"></span></span>
          <span class="mt-4 flex flex-wrap items-center gap-x-12 gap-y-4 text-meta text-ink-muted"><span data-i18n="tl.${t.n}.when"></span><span class="inline-flex items-center gap-4 rounded-tags px-8 font-medium ${t.chip}">${ic("clock", 16)}<span data-i18n="tl.${t.n}.dur"></span></span></span>
          <span class="mt-8 flex flex-wrap gap-8">${Array.from({ length: t.stats }, (_, k) => `<span class="inline-flex rounded-tags px-12 py-4 text-label font-semibold ${t.chip}" data-i18n="tl.${t.n}.st${k + 1}"></span>`).join("")}</span>
          <span class="mt-8 block text-body-md font-normal text-ink-muted group-aria-expanded:hidden" data-i18n="tl.${t.n}.s"></span>
        </span>
        <span class="mt-4 inline-flex text-ink-muted transition-transform duration-(--duration-base) group-aria-expanded:rotate-180">${ic("chevron-down", 20)}</span>
      </button>
    </h3>
    <div id="tl-p-${t.n}" role="region" aria-labelledby="tl-b-${t.n}" data-tl-panel data-open="true" class="grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity] duration-(--duration-base) ease-(--ease-emphasized) data-[open=false]:grid-rows-[0fr] data-[open=false]:opacity-0">
      <div class="overflow-hidden">
        <div class="px-20 pb-20 max-sm:px-16 max-sm:pb-16">
          <ul class="flex flex-col gap-8 border-t border-line pt-16">${Array.from({ length: t.ach }, (_, k) => `<li class="flex items-start gap-8 text-body-md"><span class="mt-4 inline-flex size-20 shrink-0 items-center justify-center rounded-full ${t.node}">${ic("check", 16)}</span><span data-rich data-i18n="tl.${t.n}.a${k + 1}"></span></li>`).join("")}</ul>
          <div class="mt-16">${chips(t.chips, t.chip)}</div>
        </div>
      </div>
    </div>
  </div>
</li>`;
const timeline = `
<div class="mt-48 max-w-[900px]">
  <div class="flex flex-wrap items-center justify-between gap-16 pb-16">
    <h3 class="flex items-center gap-8 text-title-sm font-semibold">${ic("building-2", 20, "text-accent-text")}<span data-i18n="tl.title">Where I have worked</span></h3>
    <button type="button" data-tl-all aria-pressed="false" class="${GHOST} min-h-44">${ic("chevrons-up-down", 16)}<span data-tl-all-label data-i18n="tl.expand">Expand all</span></button>
  </div>
  <div class="relative" data-spine-host>
    <div aria-hidden="true" class="absolute bottom-0 left-[21px] top-0 w-[3px] rounded-full bg-line max-sm:left-[21px]"></div>
    <div aria-hidden="true" data-spine class="absolute bottom-0 left-[21px] top-0 w-[3px] origin-top rounded-full bg-linear-to-b from-accent-fill to-evidence-text" style="transform:scaleY(var(--p,1))"></div>
    <ol class="relative">${TL.map(tlItem).join("")}</ol>
  </div>
</div>`;

// ---- Stack ----
const stackGroup = (k, icon, items, span, i) => `<div class="lift ${CARD} ${span}" data-reveal style="--i:${i}"><h3 class="mb-16 flex items-center gap-8 text-title-sm font-semibold"><span class="inline-flex size-32 items-center justify-center rounded-full bg-accent-wash text-accent-text">${ic(icon, 16)}</span><span data-i18n="stack.${k}"></span></h3>${chips(items)}</div>`;

// ---- Education ----
const eduCard = (n) => `
<li class="lift ${CARD} flex items-start gap-16" data-reveal style="--i:${n}">
  <span class="inline-flex size-44 shrink-0 items-center justify-center rounded-full bg-accent-wash text-accent-text">${ic("graduation-cap", 20)}</span>
  <div><p class="font-semibold" data-i18n="edu.${n}.t"></p><p class="mt-4 text-body-md text-ink-muted" data-i18n="edu.${n}.s"></p><p class="mt-8 inline-flex items-center gap-4 text-meta font-medium text-accent-text">${ic("clock", 16)}<span data-i18n="edu.${n}.when"></span></p></div>
</li>`;

const social = (href, label, key, icon) => `<a href="${href}" class="${GHOST}" rel="noopener noreferrer" target="_blank">${ic(icon, 16)}<span data-i18n="${key}">${label}</span>${ic("arrow-up-right", 16, "text-ink-muted")}</a>`;
const stat = (n, i) => `<li class="lift rounded-cards border border-line bg-surface p-20 ${rise(i + 2)}"><p class="font-serif text-heading-sm font-semibold text-accent-text" data-i18n="hero.stat.${n}.v"></p><p class="mt-4 text-body-md text-ink-muted" data-i18n="hero.stat.${n}.l"></p></li>`;

const landing = `
<section data-screen="landing" class="overflow-x-clip">
  ${header()}
  <main>
    <section>
      <div class="${PAGE} grid grid-cols-[1fr_320px] items-center gap-48 py-64 max-lg:grid-cols-1 max-lg:gap-32 max-md:py-48 max-sm:py-32">
        <div>
          <p class="inline-flex items-center gap-8 rounded-tags bg-success-wash px-16 py-4 text-label font-medium text-success-text ${rise(0)}">${ic("circle-check", 16)}<span data-i18n="hero.available">Open to remote roles</span></p>
          <h1 class="mt-24 font-serif text-display font-semibold max-md:text-heading-sm ${rise(1)}" data-i18n="hero.name">Janier Alejandro Banguera Correa</h1>
          <p class="mt-12 font-serif text-subheading text-accent-text ${rise(2)}" data-i18n="hero.role"></p>
          <p class="mt-8 inline-flex items-center gap-8 text-meta text-ink-muted ${rise(2)}">${ic("map-pin", 16)}<span data-i18n="hero.location"></span></p>
          <p class="mt-16 max-w-[56ch] text-body-lg text-ink-muted ${rise(3)}" data-i18n="hero.lead"></p>
          <div class="mt-32 flex flex-wrap items-center gap-12 max-sm:flex-col max-sm:items-stretch ${rise(4)}">
            <a href="#contact" class="${PRIMARY}"><span data-i18n="cta.contact">Contact me</span>${ic("mail", 16)}</a>
            <a href="#projects" class="${GHOST}"><span data-i18n="cta.projects">See projects</span>${ic("arrow-right", 16)}</a>
          </div>
        </div>
        <ul class="flex flex-col gap-12 max-lg:grid max-lg:grid-cols-3 max-sm:grid-cols-1">${stat(1, 0)}${stat(2, 1)}${stat(3, 2)}</ul>
      </div>
    </section>

    <section id="experience" class="${SEC}">
      ${secHead("briefcase", "exp.eyebrow", "exp.title", "Experience", "What I do")}
      <ul class="mt-24 grid grid-cols-3 gap-24 max-md:grid-cols-1">
        ${cap(1, "credit-card", 0)}${cap(2, "cloud", 1)}${cap(3, "cpu", 2)}
      </ul>
      ${timeline}
    </section>

    <section id="projects" class="${SEC}">
      <div class="flex flex-wrap items-end justify-between gap-16">
        <div>${secHead("folder-git-2", "sel.eyebrow", "sel.title", "Selected projects", "Work you can open and use")}</div>
        <a href="#/projects" class="${LINK}"><span data-i18n="sel.all"></span>${ic("arrow-right", 16)}</a>
      </div>
      <ul class="mt-24 flex flex-col gap-16">${projectRows}</ul>
    </section>

    <section id="stack" class="${SEC}">
      ${secHead("layers", "stack.eyebrow", "stack.title", "Stack", "Tools I reach for")}
      <div class="mt-24 grid grid-cols-1 gap-24 md:grid-cols-6">
        ${stackGroup("g1", "code-xml", ["Python", "Django", "FastAPI", "Flask", "REST", "GraphQL"], "md:col-span-2", 0)}
        ${stackGroup("g2", "cloud", ["AWS Lambda", "API Gateway", "S3", "DynamoDB", "SQS", "EventBridge", "KMS", "AWS SAM", "CDK", "Terraform", "PostgreSQL", "MongoDB", "Docker", "Kubernetes (EKS)"], "md:col-span-2", 1)}
        ${stackGroup("g3", "shield-check", ["Pytest", "GitHub Actions", "Jenkins", "Idempotency", "Webhooks", "Reconciliation", "PCI DSS"], "md:col-span-2", 2)}
        ${stackGroup("g4", "cpu", ["AI harness engineering", "LLM agents", "LLM evals"], "md:col-span-3", 3)}
        ${stackGroup("g5", "folder-git-2", ["Go", "Rust", "TypeScript"], "md:col-span-3", 4)}
      </div>
    </section>

    <section id="education" class="${SEC}">
      ${secHead("graduation-cap", "edu.eyebrow", "edu.title", "Education", "Education")}
      <ul class="mt-24 grid grid-cols-2 gap-24 max-md:grid-cols-1">${eduCard(1)}${eduCard(2)}</ul>
      <p class="mt-24 inline-flex items-center gap-8 text-body-md" data-reveal style="--i:2">${ic("languages", 20, "text-accent-text")}<span class="font-medium" data-i18n="lang.t">Languages</span><span class="text-ink-muted" data-i18n="lang.b"></span></p>
    </section>

    <section id="about" class="${SEC}">
      <div class="grid grid-cols-[1fr_2fr] gap-48 max-md:grid-cols-1 max-md:gap-16">
        <div>${secHead("user", "about.eyebrow", "about.title", "About", "A little about me")}</div>
        <p class="max-w-[62ch] font-serif text-subheading leading-[1.5] text-ink max-sm:text-title-sm" data-reveal style="--i:1" data-i18n="about.body"></p>
      </div>
    </section>

    <section id="contact" class="${SEC}">
      <div class="rounded-feature-card bg-surface-2 p-48 max-sm:p-24" data-reveal style="--i:0">
        <div class="max-w-[56ch]">
          ${secHead("send", "contact.eyebrow", "contact.title", "Contact", "Let us talk")}
          <p class="mt-12 text-body-lg text-ink-muted" data-i18n="contact.lead"></p>
          <div class="mt-32 flex flex-wrap gap-12 max-sm:flex-col max-sm:items-stretch">
            <button type="button" disabled class="${PRIMARY} cursor-not-allowed">${ic("mail", 16)}<span class="${PHX}" data-i18n="contact.email">Email — pending</span></button>
            <a href="#contact" class="${GHOST}">${ic("file-down", 16)}<span class="${PHX}" data-i18n="contact.cv">Download CV (English)</span></a>
          </div>
          <div class="mt-12 flex flex-wrap gap-12 max-sm:flex-col max-sm:items-stretch">
            ${social("https://www.linkedin.com/in/janier-alejandro-banguera-correa-058665b1/", "LinkedIn", "contact.linkedin", "linkedin")}
            ${social("https://github.com/acorrea-B", "GitHub", "contact.github", "github")}
            ${social("https://himalayas.app/@alejandrobcorrea", "Himalayas", "contact.himalayas", "globe")}
            ${social("https://acorrea-b.com", "Website", "contact.website", "globe")}
          </div>
        </div>
      </div>
    </section>
  </main>
  ${footer}
</section>`;

const projectsPage = `
<section data-screen="projects" class="overflow-x-clip" hidden>
  ${header()}
  <main>
    <div class="${PAGE} py-64 max-sm:py-48">
      <div class="max-w-[640px]">
        <p class="${EYEBROW}">${ic("folder-git-2", 16, "text-accent-text")}<span data-i18n="pp.eyebrow"></span></p>
        <h1 class="mt-12 font-serif text-display font-semibold max-md:text-heading-sm ${rise(1)}" data-i18n="pp.title"></h1>
        <p class="mt-16 text-body-lg text-ink-muted ${rise(2)}" data-i18n="pp.lead"></p>
      </div>
    </div>
    <section class="${SEC}">
      <div class="flex items-center gap-12">
        <h2 class="${EYEBROW}" data-i18n="nav.projects"></h2>
        <span class="inline-flex min-h-24 min-w-24 items-center justify-center rounded-full bg-accent-wash px-8 text-label font-semibold text-accent-text">2</span>
      </div>
      <ul class="mt-16 flex flex-col gap-16">${projectRows}${soonRow}</ul>
    </section>
  </main>
  ${footer}
</section>`;

const BARBTN = `inline-flex min-h-44 items-center gap-8 rounded-buttons border border-line-strong px-12 text-meta font-medium text-ink hover:bg-canvas aria-checked:border-accent-fill aria-checked:bg-accent-wash aria-checked:text-accent-text ${FOCUS}`;
const bgroup = (label, inner) => `<div class="flex items-center gap-8"><span class="font-mono text-label uppercase tracking-[0.08em] text-ink-muted" data-i18n="bar.${label}"></span><div role="radiogroup" class="flex flex-wrap gap-8" data-i18n-attr="aria-label:bar.${label}" aria-label="${label}">${inner}</div></div>`;
const bar = `
<aside id="proto-bar" aria-label="Prototype controls" class="fixed inset-x-0 bottom-0 z-50 border-t border-dashed border-line-strong bg-surface-2 text-ink">
  <div class="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-24 gap-y-8 px-16 py-8 max-md:justify-between">
    <span class="rounded-buttons bg-ink px-12 py-4 font-mono text-label font-semibold uppercase tracking-[0.08em] text-canvas" data-i18n="bar.tag">Prototype</span><span class="text-meta text-ink-muted underline decoration-dotted underline-offset-4 max-md:hidden" data-i18n="ph.note"></span>
    <button type="button" data-toggle="bar-groups" aria-expanded="false" aria-controls="bar-groups" class="${BARBTN} md:hidden"><span data-i18n="bar.toggle">Prototype controls</span></button>
    <div id="bar-groups" hidden class="flex flex-wrap items-center gap-x-24 gap-y-8 max-md:absolute max-md:inset-x-0 max-md:bottom-full max-md:flex-col max-md:items-stretch max-md:border-t max-md:border-dashed max-md:border-line-strong max-md:bg-surface-2 max-md:p-16 md:flex">
      ${bgroup("scheme", ["system", "light", "dark"].map((v) => `<button type="button" role="radio" aria-checked="false" data-switch="scheme" data-value="${v}" class="${BARBTN}" data-i18n="scheme.${v}"></button>`).join(""))}
      ${bgroup("lang", ["en", "es"].map((v) => `<button type="button" role="radio" aria-checked="false" data-switch="lang" data-value="${v}" class="${BARBTN}">${v.toUpperCase()}</button>`).join(""))}
      ${bgroup("motion", ["full", "reduced"].map((v) => `<button type="button" role="radio" aria-checked="false" data-switch="motion" data-value="${v}" class="${BARBTN}" data-i18n="motion.${v}"></button>`).join(""))}
      <div class="flex items-center gap-8"><span class="font-mono text-label uppercase tracking-[0.08em] text-ink-muted" data-i18n="bar.screen"></span><nav class="flex flex-wrap gap-8">${["landing", "projects"].map((s) => `<a href="#/${s === "landing" ? "" : s}" data-goto="${s}" class="${BARBTN} aria-[current=page]:border-accent-fill aria-[current=page]:bg-accent-wash aria-[current=page]:text-accent-text" data-i18n="screen.${s}"></a>`).join("")}</nav></div>
    </div>
  </div>
</aside>`;

const html = (head, tail) => `<!doctype html>
<html lang="en" data-motion="full">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<link rel="canonical" href="https://acorrea-b.com/">
<meta property="og:url" content="https://acorrea-b.com/">
<title>Janier Alejandro Banguera Correa — Senior Backend Engineer</title>
<link rel="icon" href="data:,">
${head}
<script>document.documentElement.classList.add("js");try{var s=JSON.parse(localStorage.getItem("pap-proto-v3")||"{}"),r=document.documentElement;if(s.scheme&&s.scheme!=="system")r.dataset.scheme=s.scheme;if(s.motion)r.dataset.motion=s.motion;if(s.lang)r.lang=s.lang}catch(e){}</script>
</head>
<body class="min-h-screen bg-canvas pb-[120px] text-ink max-md:pb-72">
${landing}${projectsPage}
${bar}
${tail}
</body>
</html>
`;

const css = readFileSync("dist/app.css", "utf8");
const js = readFileSync("app.js", "utf8");
const copyRaw = readFileSync("spec/copy.json", "utf8");
const copy = JSON.parse(copyRaw);
const copyInline = JSON.stringify(copy).replaceAll("<", "\\u003c");

// Server-render the English copy so the page reads correctly without JS.
const esc = (v) => v.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const fill = (src) =>
  src.replace(/(<(\w+)\b[^>]*\sdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, key, _c, close) => {
    const v = copy.en[key];
    if (v == null) return m;
    const body = /\sdata-rich\b/.test(open) ? esc(v).replace(/\[\[(.+?)\]\]/g, `<span class="${PILL}">$1</span>`) : esc(v);
    return `${open}${body}${close}`;
  });

const multi = fill(html(`<link rel="stylesheet" href="app.css">`, `<script src="app.js"></script>`));
for (const f of ["index.html", "landing.html", "projects.html"]) writeFileSync(`dist/${f}`, multi);
writeFileSync("dist/copy.json", copyRaw);
writeFileSync("dist/app.js", js);
writeFileSync("dist/single.html", fill(html(`<style>${css}</style>`, `<script>window.__COPY__=${copyInline};</script>\n<script>${js.replaceAll("</script", "<\\/script")}</script>`)));
console.log("built: index/landing/projects/single");
