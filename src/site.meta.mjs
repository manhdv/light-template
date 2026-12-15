/**
 * Public site identity shared by Astro, build scripts and the content layer.
 *
 * This file deliberately has no Astro or Vite imports so Node scripts can read
 * it directly. Edit these values first when you turn the template into a site.
 */
export const SITE_META = {
  name: 'Light',
  tagline: 'Một mẫu website phân tích tài chính, gọn và minh bạch.',
  description:
    'Mẫu website tĩnh cho phân tích định giá cổ phiếu Việt Nam: mô hình DCF, DDM, cách đọc báo cáo tài chính và những giả định phía sau con số.',
  url: 'https://example.com',
  locale: 'vi-VN',
  author: 'Light',
  contactEmail: 'hello@example.com',
  ogImage: '/og-default.png',
};
