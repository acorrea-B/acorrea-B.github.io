/** The colour scheme choice: follow the OS, or force light or dark. */
export const schemes = ['system', 'light', 'dark'] as const;

export type Scheme = (typeof schemes)[number];

/** localStorage key; absent means "system". No cookie, no network. */
export const schemeKey = 'scheme';

/** Reads the stored choice; a missing, unknown or unreadable value means "system". */
export function readScheme(storage: Pick<Storage, 'getItem'>): Scheme {
  try {
    const value = storage.getItem(schemeKey);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

/**
 * Applies a choice to <html> (data-scheme forces color-scheme; no attribute follows the OS) and
 * persists it. A storage failure is swallowed: the choice then lasts for the page view.
 */
export function applyScheme(
  root: HTMLElement,
  storage: Pick<Storage, 'setItem' | 'removeItem'>,
  scheme: Scheme,
): void {
  if (scheme === 'system') root.removeAttribute('data-scheme');
  else root.dataset.scheme = scheme;
  try {
    if (scheme === 'system') storage.removeItem(schemeKey);
    else storage.setItem(schemeKey, scheme);
  } catch {
    // Private mode or blocked storage: keep the in-page choice only.
  }
}

/**
 * Blocking inline script for <head> (static-export safe, runs before first paint): marks the page
 * as scripted (`js`, which gates the reveal motion) and restores a stored scheme. Without a stored
 * choice it sets nothing, so CSS color-scheme follows the OS live.
 */
export const schemeInitScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var s=localStorage.getItem('${schemeKey}');if(s==='light'||s==='dark')d.dataset.scheme=s}catch(e){}})()`;

/** Same-tab change notification: the `storage` event only fires in other tabs. */
const changeEvent = 'schemechange';

/** useSyncExternalStore subscription: this tab's changes and other tabs' storage events. */
export function subscribeScheme(onChange: () => void): () => void {
  /** Another tab changed the choice: mirror it on <html> (no attribute for system), then notify. */
  const onStorage = () => {
    const scheme = readScheme(safeStorage());
    if (scheme === 'system') document.documentElement.removeAttribute('data-scheme');
    else document.documentElement.dataset.scheme = scheme;
    onChange();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(changeEvent, onChange);
  };
}

/** window.localStorage itself can throw (blocked storage): fall back to an empty store. */
function safeStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem: () => undefined, removeItem: () => undefined };
  }
}

/** Client snapshot: the stored choice. */
export function getSchemeSnapshot(): Scheme {
  return readScheme(safeStorage());
}

/** Applies a choice from the toggle and tells this tab's subscribers. */
export function chooseScheme(scheme: Scheme): void {
  applyScheme(document.documentElement, safeStorage(), scheme);
  window.dispatchEvent(new Event(changeEvent));
}
