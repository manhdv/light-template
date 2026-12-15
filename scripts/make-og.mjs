/**
 * Generates the default Open Graph image (1200×630) used by every page that does
 * not have its own image. Simple wordmark on paper, no external assets.
 * Run: npm run og
 */
import sharp from 'sharp';
import { SITE_META } from '../src/site.meta.mjs';

const width = 1200;
const height = 630;
const escapeXml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const host = new URL(SITE_META.url).host;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="#FBFAF7"/>
  <rect x="0" y="0" width="${width}" height="8" fill="#14171F"/>
  <rect x="0" y="${height - 8}" width="${width}" height="8" fill="#14171F"/>
  <rect x="0" y="${height - 24}" width="${width}" height="1" fill="#D9D6CE"/>

  <text x="80" y="196" font-family="DejaVu Serif, Georgia, serif" font-size="108" letter-spacing="8" fill="#14171F">${escapeXml(SITE_META.name.toUpperCase())}</text>
  <line x1="80" y1="240" x2="1120" y2="240" stroke="#D9D6CE" stroke-width="1"/>

  <text x="82" y="318" font-family="DejaVu Serif, Georgia, serif" font-size="32" font-style="italic" fill="#4B5563">${escapeXml(SITE_META.tagline)}</text>

  <g font-family="DejaVu Sans, Helvetica, Arial, sans-serif" font-size="19" fill="#4B5563" letter-spacing="2">
    <text x="82" y="430">DCF · DDM · BÁO CÁO TÀI CHÍNH · MÔ HÌNH TÁI LẬP</text>
  </g>

  <g font-family="DejaVu Sans, Helvetica, Arial, sans-serif" font-size="21" fill="#1D4ED8">
    <text x="82" y="560">${escapeXml(host)}</text>
  </g>

  <g stroke="#1D4ED8" stroke-width="2" fill="none">
    <polyline points="860,470 920,440 980,448 1040,390 1100,340"/>
  </g>
  <g stroke="#B45309" stroke-width="2" stroke-dasharray="6 4" fill="none">
    <polyline points="860,500 920,486 980,478 1040,452 1100,430"/>
  </g>
  <text x="1040" y="310" font-family="DejaVu Sans, Helvetica, Arial, sans-serif" font-size="16" fill="#4B5563">minh họa</text>
</svg>`;

const target = new URL('../public/og-default.png', import.meta.url);
await sharp(Buffer.from(svg)).png().toFile(target.pathname);
console.log(`Wrote ${target.pathname}`);
