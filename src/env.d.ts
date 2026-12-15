/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_NEWSLETTER_ACTION?: string;
  readonly PUBLIC_SHOW_SAMPLES?: string;
  readonly PUBLIC_ADS_DISABLED?: string;
  readonly PUBLIC_ADSENSE_CLIENT?: string;
  readonly PUBLIC_AD_SLOT_IN_ARTICLE_1?: string;
  readonly PUBLIC_AD_SLOT_IN_ARTICLE_2?: string;
  readonly PUBLIC_AD_SLOT_SIDEBAR?: string;
  readonly PUBLIC_GSC_VERIFICATION?: string;
  readonly PUBLIC_STYLEGUIDE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  __loadAds?: () => void;
  __ADS_DEFER?: boolean;
  adsbygoogle?: unknown[];
}
