#!/usr/bin/env node
/**
 * Scaffold a post with valid frontmatter.
 *
 *   node scripts/new-post.mjs "Title" --category phuong-phap-dinh-gia
 *   node scripts/new-post.mjs "Title" --category phan-tich-co-phieu --slug my-slug --tags dcf,retail
 *
 * The post is created as a draft. Replace the description placeholder before
 * publishing: the schema requires 80–170 characters.
 */
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const CATEGORIES = ['phan-tich-co-phieu', 'phuong-phap-dinh-gia', 'doc-bao-cao-tai-chinh', 'cong-cu-ma-nguon'];

const args = process.argv.slice(2);
const title = args.find((arg) => !arg.startsWith('--'));
if (!title) {
  console.error('Usage: node scripts/new-post.mjs "Title" --category phuong-phap-dinh-gia [--slug my-slug]');
  process.exit(1);
}
if (title.length > 90) {
  console.error(`Title is ${title.length} characters; the schema limit is 90.`);
  process.exit(1);
}

function option(name, fallback) {
  const index = args.indexOf(`--${name}`);
  if (index === -1) return fallback;
  return args[index + 1] ?? fallback;
}

const category = option('category', 'phuong-phap-dinh-gia');
if (!CATEGORIES.includes(category)) {
  console.error(`Unknown category "${category}". Use one of: ${CATEGORIES.join(', ')}.`);
  process.exit(1);
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const slug = option('slug', slugify(title));
if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`Invalid slug "${slug}". Use lowercase letters, digits and hyphens.`);
  process.exit(1);
}

const tags = (option('tags', '') || '')
  .split(',')
  .map((tag) => tag.trim())
  .filter(Boolean);
for (const tag of tags) {
  if (!/^[a-z0-9-]+$/.test(tag)) {
    console.error(`Invalid tag "${tag}". Tags must be lowercase kebab-case.`);
    process.exit(1);
  }
}

const today = new Date().toISOString().slice(0, 10);
const description =
  "Thay mô tả này bằng một hoặc hai câu nêu luận điểm của bài và vì sao nó quan trọng (80-170 ký tự).";
const file = join('src', 'content', 'posts', `${slug}.mdx`);

if (existsSync(file)) {
  console.error(`Refusing to overwrite existing file: ${file}`);
  process.exit(1);
}

const lines = [
  '---',
  `title: ${JSON.stringify(title)}`,
  `description: ${JSON.stringify(description)}`,
  `pubDate: ${today}`,
  `category: ${category}`,
  `tags: [${tags.join(', ')}]`,
  ...(category === 'phan-tich-co-phieu' ? [`dataAsOf: ${today}`] : []),
  'draft: true',
  'math: false',
  'sample: false',
  'keyFigures: []',
  '---',
  '',
  '<!-- Write the post here. Every heading becomes a TOC entry; h2 and h3 are included. -->',
  '',
  'Replace this paragraph with the opening. State what the post is about and what the reader',
  'will be able to check by the end.',
  '',
];

await mkdir(join('src', 'content', 'posts'), { recursive: true });
await writeFile(file, lines.join('\n'), 'utf8');

console.log(`Created ${file}`);
console.log('Next: replace the description placeholder, set draft: false when ready, then run npm run check.');
