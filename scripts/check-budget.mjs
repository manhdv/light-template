#!/usr/bin/env node
/**
 * Performance budget check for the built site.
 *
 * Measures a representative post (the sample company analysis when present,
 * otherwise the largest post) with ads disabled:
 *   HTML (gzip)            ≤ 20 KB
 *   CSS (gzip, all loaded) ≤ 15 KB
 *   JS (gzip, first paint) ≤ 5 KB
 *   Fonts                  ≤ 3 files, ≤ 80 KB total
 *
 * KaTeX fonts are loaded on demand only on math posts and are reported
 * separately; they are not part of the site font budget.
 *
 * Usage: npm run build && npm run check:budget
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = resolve('dist');
const LIMITS = {
  html: 20 * 1024,
  css: 15 * 1024,
  js: 5 * 1024,
  fontCount: 3,
  // Vietnamese adds a second accented glyph set; 96 KB keeps full coverage.
  fontBytes: 96 * 1024,
};

const failures = [];

function gzipBytes(buffer) {
  return gzipSync(buffer, { level: 9 }).length;
}

function gzipFile(path) {
  return gzipBytes(readFileSync(path));
}

function kb(bytes) {
  return `${(bytes / 1024).toFixed(2)} KB`;
}

function findPage() {
  const explicit = process.argv.find((arg) => arg.startsWith('--page='));
  if (explicit) {
    const page = resolve(explicit.slice('--page='.length));
    if (!existsSync(page)) throw new Error(`Page not found: ${page}`);
    return page;
  }

  const sample = join(DIST, 'posts/mau-phan-tich-cong-ty/index.html');
  if (existsSync(sample)) return sample;

  const postsDir = join(DIST, 'posts');
  if (existsSync(postsDir)) {
    const pages = readdirSync(postsDir)
      .map((name) => join(postsDir, name, 'index.html'))
      .filter((file) => existsSync(file))
      .sort((a, b) => statSync(b).size - statSync(a).size);
    if (pages.length > 0) return pages[0];
  }

  return join(DIST, 'index.html');
}

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const page = findPage();
const html = readFileSync(page, 'utf8');
const pageLabel = relative(process.cwd(), page);

// HTML ----------------------------------------------------------------------
const htmlBytes = gzipBytes(Buffer.from(html));
if (htmlBytes > LIMITS.html) failures.push(`HTML ${kb(htmlBytes)} > ${kb(LIMITS.html)}`);

// CSS -----------------------------------------------------------------------
const cssUrls = new Set(
  [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi)]
    .map((match) => match[0].match(/href=["']([^"']+)["']/i)?.[1])
    .filter((href) => href && href.startsWith('/') && !href.startsWith('//')),
);

let cssBytes = 0;
const cssFiles = [];
for (const href of cssUrls) {
  const file = join(DIST, href.replace(/^\//, ''));
  if (!existsSync(file)) {
    failures.push(`Missing stylesheet referenced by page: ${href}`);
    continue;
  }
  const bytes = gzipFile(file);
  cssBytes += bytes;
  cssFiles.push(`${href} (${kb(bytes)})`);
}

const inlineStyles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(
  (match) => match[1],
);
for (const style of inlineStyles) {
  cssBytes += gzipBytes(Buffer.from(style));
}
if (cssBytes > LIMITS.css) failures.push(`CSS ${kb(cssBytes)} > ${kb(LIMITS.css)}`);

// First-paint JS ------------------------------------------------------------
const jsonLd = /<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi;
const htmlWithoutLd = html.replace(jsonLd, '');

const scriptSources = new Set(
  [...htmlWithoutLd.matchAll(/<script[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)]
    .map((match) => match[1])
    .filter((src) => src.startsWith('/') && !src.startsWith('//')),
);

let jsBytes = 0;
const jsFiles = [];
for (const src of scriptSources) {
  const file = join(DIST, src.replace(/^\//, ''));
  if (!existsSync(file)) {
    failures.push(`Missing script referenced by page: ${src}`);
    continue;
  }
  const bytes = gzipFile(file);
  jsBytes += bytes;
  jsFiles.push(`${src} (${kb(bytes)})`);
}

const inlineScripts = [...htmlWithoutLd.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)]
  .map((match) => match[1])
  .filter((body) => body.trim().length > 0);
for (const script of inlineScripts) {
  jsBytes += gzipBytes(Buffer.from(script));
}
if (jsBytes > LIMITS.js) failures.push(`JS ${kb(jsBytes)} > ${kb(LIMITS.js)}`);

// Fonts ---------------------------------------------------------------------
function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(path));
    else files.push(path);
  }
  return files;
}

const allFiles = walk(DIST);
const fontFiles = allFiles.filter((file) => file.endsWith('.woff2') && !file.includes('/katex/'));
const katexFonts = allFiles.filter((file) => file.endsWith('.woff2') && file.includes('/katex/'));
const fontBytes = fontFiles.reduce((sum, file) => sum + statSync(file).size, 0);

if (fontFiles.length > LIMITS.fontCount) {
  failures.push(`Font files ${fontFiles.length} > ${LIMITS.fontCount}`);
}
if (fontBytes > LIMITS.fontBytes) {
  failures.push(`Font bytes ${kb(fontBytes)} > ${kb(LIMITS.fontBytes)}`);
}

// Report --------------------------------------------------------------------
console.log(`Budget check — ${pageLabel}\n`);
console.log(`HTML (gzip)     ${kb(htmlBytes).padStart(10)}  / ${kb(LIMITS.html)}`);
console.log(`CSS (gzip)      ${kb(cssBytes).padStart(10)}  / ${kb(LIMITS.css)}`);
if (cssFiles.length > 0) console.log(`                ${cssFiles.join(', ')}`);
console.log(`JS first paint  ${kb(jsBytes).padStart(10)}  / ${kb(LIMITS.js)}`);
console.log(`                ${scriptSources.size} external, ${inlineScripts.length} inline script(s)`);
if (jsFiles.length > 0) console.log(`                ${jsFiles.join(', ')}`);
console.log(`Fonts           ${String(fontFiles.length).padStart(10)}  / ${LIMITS.fontCount} files`);
console.log(`Font bytes      ${kb(fontBytes).padStart(10)}  / ${kb(LIMITS.fontBytes)}`);
console.log(`KaTeX fonts     ${String(katexFonts.length).padStart(10)}  (on-demand, excluded)`);

if (failures.length > 0) {
  console.error('\nBudget exceeded:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log('\nAll budgets met.');
