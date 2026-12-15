/**
 * AdSense loader.
 *
 * Nothing here contacts Google until `window.__loadAds()` runs. BaseLayout
 * includes this module only when PUBLIC_ADS_DISABLED=false, and schedules the
 * first call after the page is idle. A consent flow can defer further by
 * assigning its own wrapper before calling `window.__loadAds()`.
 */

const ADSENSE_ORIGIN = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
const client = import.meta.env.PUBLIC_ADSENSE_CLIENT ?? '';

let scriptInjected = false;

function visible(element: Element): boolean {
  return element instanceof HTMLElement && element.offsetParent !== null;
}

function injectScript(): void {
  if (scriptInjected || !client) return;
  scriptInjected = true;

  const existing = document.querySelector<HTMLScriptElement>('script[data-adsense-loader]');
  if (existing) return;

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.dataset.adsenseLoader = 'true';
  script.src = `${ADSENSE_ORIGIN}?client=${encodeURIComponent(client)}`;
  document.head.append(script);
}

function pushVisibleSlots(): void {
  const queue = (window.adsbygoogle = window.adsbygoogle ?? []);
  document.querySelectorAll<HTMLElement>('.ad-slot').forEach((wrapper) => {
    // Never push a slot hidden by CSS (e.g. the sidebar below 1100px).
    if (!visible(wrapper)) return;
    const ins = wrapper.querySelector<HTMLElement>('ins.adsbygoogle');
    if (!ins || ins.dataset.adPushed === 'true') return;
    ins.dataset.adPushed = 'true';
    queue.push({});
  });
}

function loadAds(): void {
  if (!client) return;
  pushVisibleSlots();
  injectScript();
}

window.__loadAds = loadAds;

function schedule(): void {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => loadAds(), { timeout: 2500 });
  } else {
    window.setTimeout(() => loadAds(), 2000);
  }
}

// A consent flow can set window.__ADS_DEFER = true before this module runs and
// call window.__loadAds() after consent is collected.
if (!window.__ADS_DEFER) schedule();
