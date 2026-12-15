/**
 * Shared AdSense configuration for the layout and ad slots.
 *
 * Ads stay off unless PUBLIC_ADS_DISABLED is explicitly "false" and a
 * publisher ID is present. The publisher ID is rendered into the page so
 * AdSense can verify the site from the initial HTML.
 */
export const ADS_CLIENT = (import.meta.env.PUBLIC_ADSENSE_CLIENT ?? '').trim();

export const ADS_READY =
  import.meta.env.PUBLIC_ADS_DISABLED === 'false' && ADS_CLIENT.length > 0;

export const ADSENSE_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS_CLIENT)}`;
