// Prototype runtime: scheme/lang/motion switches on <html>, hash router, copy swap, timeline accordion,
// scroll reveal and scroll-linked timeline spine. ?scheme=dark&lang=es&motion=reduced overrides saved state.
(() => {
  const root = document.documentElement;
  const KEY = "pap-proto-v3";
  const SCREENS = ["landing", "projects"];
  const opts = { scheme: ["system", "light", "dark"], lang: ["en", "es"], motion: ["full", "reduced"] };
  const PILL = "mx-4 inline-flex rounded-tags bg-accent-wash px-8 text-label font-semibold text-accent-text";
  const state = { scheme: "system", lang: "en", motion: "full" };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  const qp = new URLSearchParams(location.search);
  Object.keys(opts).forEach((k) => { const v = qp.get(k); if (v && opts[k].includes(v)) state[k] = v; });
  let copy = window.__COPY__ || {};
  const t = (k) => (copy[state.lang] || {})[k];
  const reduced = () => state.motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setText(el, v) {
    if (!el.hasAttribute("data-rich")) { el.textContent = v; return; }
    el.textContent = "";
    v.split(/\[\[(.+?)\]\]/g).forEach((part, i) => {
      if (i % 2) { const s = document.createElement("span"); s.className = PILL; s.textContent = part; el.appendChild(s); }
      else if (part) el.appendChild(document.createTextNode(part));
    });
  }

  function applyState() {
    if (state.scheme === "system") root.removeAttribute("data-scheme"); else root.dataset.scheme = state.scheme;
    root.dataset.motion = state.motion;
    root.lang = state.lang;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {}
    document.querySelectorAll("[data-i18n]").forEach((el) => { const v = t(el.dataset.i18n); if (v != null) setText(el, v); });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(",").forEach((p) => { const [a, k] = p.split(":"); const v = t(k); if (v != null) el.setAttribute(a, v); });
    });
    document.querySelectorAll("[data-switch]").forEach((b) => {
      const on = state[b.dataset.switch] === b.dataset.value;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    updateSpine();
  }

  function screenFromLocation() {
    const f = location.pathname.split("/").pop().replace(".html", "");
    if (location.hash === "#/projects" || (f === "projects" && !location.hash)) return "projects";
    return "landing";
  }
  const scrollToId = () => {
    const id = location.hash.replace(/^#\/?/, "");
    const el = id && id !== "projects" ? document.getElementById(id) : null;
    if (el) el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" }); else window.scrollTo(0, 0);
  };
  let current = null;
  function show(name) {
    if (name === current) return;
    current = name;
    document.querySelectorAll("[data-screen]").forEach((s) => {
      const on = s.dataset.screen === name;
      s.hidden = !on;
      s.classList.remove("animate-page-in");
      if (on) { void s.offsetWidth; s.classList.add("animate-page-in"); }
    });
    document.querySelectorAll("[data-goto]").forEach((a) => a.setAttribute("aria-current", a.dataset.goto === name ? "page" : "false"));
    if (name === "landing") scrollToId(); else window.scrollTo(0, 0);
    observeReveal();
  }
  window.addEventListener("hashchange", () => {
    const n = screenFromLocation();
    if (n === current) scrollToId(); else show(n);
  });

  // Switch radiogroups, popovers.
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-switch]");
    if (b && opts[b.dataset.switch]?.includes(b.dataset.value)) { state[b.dataset.switch] = b.dataset.value; applyState(); return; }
    const tg = e.target.closest("[data-toggle]");
    if (tg) { const p = document.getElementById(tg.dataset.toggle); const open = p.hidden; p.hidden = !open; tg.setAttribute("aria-expanded", String(open)); }
  });
  document.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    const b = e.target.closest("[data-switch]"); if (!b) return;
    const g = [...b.parentElement.querySelectorAll("[data-switch]")]; const i = g.indexOf(b);
    const n = g[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : g.length - 1)) % g.length];
    n.click(); n.focus(); e.preventDefault();
  });

  // Reveal on scroll (once). Without IntersectionObserver everything is shown.
  let io = null;
  function observeReveal() {
    const els = document.querySelectorAll("[data-reveal]:not(.is-in)");
    if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("is-in")); return; }
    io = io || new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach((el) => io.observe(el));
  }

  // Timeline accordion: hover (mouse), keyboard focus, click/tap/Enter. One open at a time unless "Expand all".
  const items = [...document.querySelectorAll("[data-tl-item]")];
  let expandAll = false; let lastPointer = "";
  function setOpen(it, o) {
    it.querySelector("[aria-expanded]").setAttribute("aria-expanded", String(o));
    const p = it.querySelector("[data-tl-panel]"); p.dataset.open = String(o); p.setAttribute("aria-hidden", String(!o));
  }
  const isOpen = (it) => it.querySelector("[aria-expanded]").getAttribute("aria-expanded") === "true";
  function openOnly(it) { items.forEach((x) => setOpen(x, x === it)); }
  items.forEach((it) => {
    const btn = it.querySelector("[aria-expanded]");
    btn.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType; });
    it.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !expandAll) openOnly(it); });
    btn.addEventListener("focus", () => { if (!expandAll && btn.matches(":focus-visible")) openOnly(it); });
    btn.addEventListener("click", () => {
      const mouse = lastPointer === "mouse"; lastPointer = "";
      if (expandAll) { setOpen(it, !isOpen(it)); return; }
      if (mouse && isOpen(it)) return; // hover already opened it
      if (isOpen(it)) setOpen(it, false); else openOnly(it);
    });
  });
  const allBtn = document.querySelector("[data-tl-all]");
  allBtn?.addEventListener("click", () => {
    expandAll = !expandAll;
    items.forEach((x) => setOpen(x, expandAll || x === items[0]));
    allBtn.setAttribute("aria-pressed", String(expandAll));
    const lab = allBtn.querySelector("[data-tl-all-label]"); lab.dataset.i18n = expandAll ? "tl.collapse" : "tl.expand"; lab.textContent = t(lab.dataset.i18n) || lab.textContent;
  });
  if (items.length) items.forEach((x, i) => setOpen(x, i === 0));

  // Timeline spine: scroll-linked scaleY (fully drawn when motion is reduced or JS is off).
  const host = document.querySelector("[data-spine-host]"); const spine = document.querySelector("[data-spine]");
  let ticking = false;
  function updateSpine() {
    ticking = false;
    if (!host || !spine || host.offsetParent === null) return;
    if (reduced()) { spine.style.setProperty("--p", "1"); return; }
    const r = host.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.65 - r.top) / Math.max(1, r.height)));
    spine.style.setProperty("--p", p.toFixed(3));
  }
  const tick = () => { if (!ticking) { ticking = true; requestAnimationFrame(updateSpine); } };
  addEventListener("scroll", tick, { passive: true }); addEventListener("resize", tick);

  function boot() { applyState(); show(screenFromLocation()); observeReveal(); }
  if (copy.en) boot();
  else fetch("copy.json").then((r) => r.json()).then((j) => { copy = j; boot(); }).catch(boot);
})();
