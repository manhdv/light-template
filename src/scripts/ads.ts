/**
 * AdSense slot activation.
 *
 * The adsbygoogle.js loader is server-rendered in the document head so AdSense
 * can discover it without executing JavaScript. This module only queues the
 * visible ad units; BaseLayout loads it when ads are enabled.
 */

function visible(element: Element): boolean {
  return element instanceof HTMLElement && element.offsetParent !== null;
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
  pushVisibleSlots();
}

window.__loadAds = loadAds;

// A consent flow can set window.__ADS_DEFER = true before this module runs and
// call window.__loadAds() after consent is collected. Otherwise queue slots as
// soon as the module runs.
if (!window.__ADS_DEFER) loadAds();
