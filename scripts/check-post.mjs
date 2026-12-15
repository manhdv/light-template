#!/usr/bin/env node
/**
 * Static quality gate for one post.
 *
 * Usage:
 *   node scripts/check-post.mjs <slug> [--draft-required] [--strict]
 *
 * Checks the frontmatter, component APIs, figure/table/footnote numbering,
 * placeholders, unsafe claims, internal links and draft state. This is a
 * complement to `astro check` and `npm run build`, not a replacement.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CATEGORIES = ['phan-tich-co-phieu', 'phuong-phap-dinh-gia', 'doc-bao-cao-tai-chinh', 'cong-cu-ma-nguon'];
const FIGURE_COMPONENTS = ['Figure', 'LineChart', 'BarChart', 'WaterfallChart', 'RangeChart'];
const ALLOWED_AD_PLACEMENTS = ['in-article-1', 'in-article-2'];

const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const draftRequired = args.includes('--draft-required');
const strict = args.includes('--strict');

if (!target) {
  console.error('Usage: node scripts/check-post.mjs <slug|path> [--draft-required] [--strict]');
  process.exit(2);
}

const path = target.endsWith('.mdx') || target.endsWith('.md')
  ? resolve(target)
  : resolve(`src/content/posts/${target}.mdx`);

if (!existsSync(path)) {
  console.error(`Post not found: ${path}`);
  process.exit(2);
}

const text = readFileSync(path, 'utf8');
const errors = [];
const warnings = [];
const error = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

const frontmatterMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
if (!frontmatterMatch) {
  console.error('Missing YAML frontmatter.');
  process.exit(1);
}

function parseScalar(raw) {
  let value = raw.trim();
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      return JSON.parse(value);
    } catch {
      return value.slice(1, -1);
    }
  }
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1);
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (value.startsWith('[') && value.endsWith(']')) {
    return value
      .slice(1, -1)
      .split(',')
      .map((item) => parseScalar(item))
      .filter((item) => item !== '');
  }
  return value;
}

const data = {};
for (const line of frontmatterMatch[1].split(/\r?\n/)) {
  const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
  if (!match) continue;
  data[match[1]] = parseScalar(match[2]);
}

const body = text.slice(frontmatterMatch[0].length);
const slug = path.split('/').pop().replace(/\.(mdx|md)$/, '');

// Frontmatter ---------------------------------------------------------------
for (const field of ['title', 'description', 'pubDate', 'category']) {
  if (!data[field]) error(`frontmatter.${field} is required`);
}

if (typeof data.title === 'string') {
  if (data.title.length > 90) error(`title is ${data.title.length} characters; maximum is 90`);
  if (/TODO|PLACEHOLDER/i.test(data.title)) error('title still contains a placeholder');
}
if (typeof data.description === 'string') {
  if (data.description.length < 80 || data.description.length > 170) {
    error(`description is ${data.description.length} characters; must be 80–170`);
  }
  if (/TODO|PLACEHOLDER/i.test(data.description)) error('description still contains a placeholder');
}
if (data.pubDate && !/^\d{4}-\d{2}-\d{2}/.test(String(data.pubDate))) {
  error('pubDate must start with YYYY-MM-DD');
}
if (data.category && !CATEGORIES.includes(data.category)) {
  error(`unknown category "${data.category}"`);
}
if (data.category === 'phan-tich-co-phieu' && !data.dataAsOf) {
  error('phan-tich-co-phieu posts require dataAsOf');
}
if (data.dataAsOf && !/^\d{4}-\d{2}-\d{2}/.test(String(data.dataAsOf))) {
  error('dataAsOf must start with YYYY-MM-DD');
}
if (Array.isArray(data.tags)) {
  for (const tag of data.tags) {
    if (typeof tag !== 'string' || !/^[a-z0-9-]+$/.test(tag)) {
      error(`invalid tag "${tag}"; use lowercase kebab-case`);
    }
  }
} else if (data.tags !== undefined) {
  error('tags must be an inline YAML array');
}
if (data.cover && !data.coverAlt) error('coverAlt is required when cover is set');
if (typeof data.coverAlt === 'string' && data.coverAlt.trim().length < 8) {
  warn('coverAlt is very short; describe the image');
}
if (draftRequired && data.draft !== true) {
  error('draft must be true for an unreviewed generated post');
}
if (data.sample !== undefined && typeof data.sample !== 'boolean') {
  error('sample must be true or false');
}

// Placeholders and prohibited copy -----------------------------------------
if (/\bTODO\b|\bPLACEHOLDER\b|\{\{/.test(body)) error('body contains TODO/PLACEHOLDER/{{');
if (/lorem ipsum/i.test(body)) error('body contains lorem ipsum');
if (/as an AI\b/i.test(body)) error('body must not refer to an AI author');
if (/\b(buy|sell|hold)\s+rating\b/i.test(body)) error('body contains a rating');
if (/\bprice target\b|\btarget price\b/i.test(body)) {
  warn('body mentions a price target; verify it is negated and not a recommendation');
}
if (/\bguaranteed\b|\brisk-free return\b|\bcan't lose\b|\bwill outperform\b/i.test(body)) {
  error('body contains promotional or guaranteed-return language');
}
if (/^# /m.test(body)) error('do not add an H1; PostLayout renders the title');
if (/data-pagefind-/i.test(body)) warn('do not add manual Pagefind attributes');

// Automatic layout components that must not be duplicated ------------------
if (/from\s+['"][^'"]*components\/(KeyFigures|TOC|NewsletterForm)\.astro['"]/i.test(body)) {
  error('KeyFigures, TOC and NewsletterForm are rendered by PostLayout; do not import them');
}

// Component API checks ------------------------------------------------------
if (/fairValueLow|fairValueHigh/.test(body)) {
  error('ValuationSummary uses low/high, not fairValueLow/fairValueHigh');
}
if (/<AdSlot\b[^>]*\bslot=/.test(body)) {
  error('AdSlot uses placement, not the reserved slot attribute');
}
if (/marker=\{\{/.test(body)) {
  error('RangeChart expects marker inside an item, not a marker={{...}} prop');
}
for (const component of ['StatementTable', ...FIGURE_COMPONENTS]) {
  const openTags = body.match(new RegExp(`<${component}\\b[^>]*>`, 'gs')) ?? [];
  for (const tag of openTags) {
    if (!/\bn=\{["']?\d+["']?\}/.test(tag)) {
      error(`${component} is missing an n={...} number`);
    }
  }
}

// Ad placement --------------------------------------------------------------
const adPlacements = [...body.matchAll(/<AdSlot\b[^>]*\bplacement="([^"]+)"/g)].map((m) => m[1]);
if (adPlacements.length === 0) warn('no in-article AdSlot; add placement="in-article-1" after the opening');
if (adPlacements.length > 2) error(`too many AdSlots (${adPlacements.length}); maximum is 2`);
for (const placement of adPlacements) {
  if (!ALLOWED_AD_PLACEMENTS.includes(placement)) {
    error(`AdSlot placement "${placement}" is not allowed in a post`);
  }
}
if (new Set(adPlacements).size !== adPlacements.length) {
  warn('duplicate AdSlot placement');
}

// Numbering -----------------------------------------------------------------
function checkSequence(matches, label) {
  if (matches.length === 0) return;
  matches.forEach((value, index) => {
    if (value !== index + 1) {
      error(`${label} numbering is not sequential: found ${value} at position ${index + 1}`);
    }
  });
}

const figureMatches = [...body.matchAll(new RegExp(`<(${FIGURE_COMPONENTS.join('|')})\\b[^>]*?\\bn=\\{["']?(\\d+)["']?\\}`, 'gs'))]
  .map((match) => ({ index: match.index ?? 0, n: Number(match[2]) }))
  .sort((a, b) => a.index - b.index)
  .map((item) => item.n);
checkSequence(figureMatches, 'figure');

const tableMatches = [...body.matchAll(/<StatementTable\b[^>]*?\bn=\{["']?(\d+)["']?\}/gs)]
  .map((match) => ({ index: match.index ?? 0, n: Number(match[1]) }))
  .sort((a, b) => a.index - b.index)
  .map((item) => item.n);
checkSequence(tableMatches, 'table');

const footnoteIds = [...body.matchAll(/<Footnote\b[^>]*\bid="([^"]+)"/g)].map((match) => match[1]);
if (footnoteIds.length > 0) {
  footnoteIds.forEach((id, index) => {
    if (id !== String(index + 1)) {
      error(`footnote ids must be sequential starting at 1; found "${id}" at position ${index + 1}`);
    }
  });
}

// Alt text ------------------------------------------------------------------
for (const tag of body.match(/<Figure\b[^>]*>/gs) ?? []) {
  if (/\bsrc=/.test(tag) && !/\balt=/.test(tag)) error('Figure with src is missing alt');
}
for (const tag of body.match(/<img\b[^>]*>/gs) ?? []) {
  if (!/\balt=/.test(tag)) error('img is missing alt');
}

// Sources and internal links -----------------------------------------------
const hasSourcesSection = /^##\s+(Sources|Nguồn tham khảo|Nguồn)\s*$/m.test(body);
const footnoteCount = footnoteIds.length;
if (!hasSourcesSection && footnoteCount === 0) {
  warn('no Sources section and no footnotes');
}

const linkTargets = new Set();
for (const match of body.matchAll(/\]\((\/[^)\s]+)\)/g)) linkTargets.add(match[1]);
for (const match of body.matchAll(/href="(\/[^"]+)"/g)) linkTargets.add(match[1]);

const staticPaths = new Set([
  '/', '/posts/', '/tags/', '/search/', '/about/', '/methodology/', '/contact/',
  '/privacy/', '/disclaimer/', '/terms/', '/rss.xml', '/sitemap-index.xml', '/404',
]);

for (const raw of linkTargets) {
  const clean = raw.split('#')[0].split('?')[0];
  if (!clean || clean === '/') continue;
  if (clean.startsWith('/data/') || clean.startsWith('/fonts/') || clean.startsWith('/katex/') || clean.startsWith('/pagefind/')) continue;
  if (staticPaths.has(clean)) continue;
  const postMatch = clean.match(/^\/posts\/([^/]+)\/$/);
  if (postMatch) {
    const linkedSlug = postMatch[1];
    const candidates = [`src/content/posts/${linkedSlug}.mdx`, `src/content/posts/${linkedSlug}.md`];
    if (!candidates.some((candidate) => existsSync(candidate))) {
      error(`internal link points to a missing post: ${clean}`);
    }
    continue;
  }
  const categoryMatch = clean.match(/^\/category\/([^/]+)\/$/);
  if (categoryMatch) {
    if (!CATEGORIES.includes(categoryMatch[1])) error(`internal link has an unknown category: ${clean}`);
    continue;
  }
  if (clean.startsWith('/tags/')) continue;
  error(`unrecognised internal link (check it manually): ${clean}`);
}

// Length --------------------------------------------------------------------
const words = body
  .replace(/```[\s\S]*?```/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .match(/[A-Za-z0-9’'-]+/g)?.length ?? 0;
if (words < 700) warn(`body is short (${words} words)`);
if (words > 2600) warn(`body is long (${words} words); check the content plan target`);

// Report --------------------------------------------------------------------
const label = data.title ? `"${data.title}"` : slug;
console.log(`check-post: ${slug} — ${label}\n${words} words, ${figureMatches.length} figures, ${tableMatches.length} tables, ${footnoteCount} footnotes`);

if (warnings.length > 0) {
  console.log('\nWarnings:');
  for (const message of warnings) console.log(`  - ${message}`);
}
if (errors.length > 0) {
  console.error('\nErrors:');
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}
if (strict && warnings.length > 0) {
  console.error('\nStrict mode: warnings are treated as errors.');
  process.exit(1);
}
console.log('\ncheck-post: pass');
