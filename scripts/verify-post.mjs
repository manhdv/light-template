#!/usr/bin/env node
/**
 * Verify one post against its brief and the static quality gate.
 *
 * Usage: node scripts/verify-post.mjs <slug>
 *
 * This does not run `astro build`; the orchestrator runs a single build after a
 * batch so parallel agents cannot race on `dist/`.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const slug = process.argv[2];
if (!slug) {
  console.error('Usage: node scripts/verify-post.mjs <slug>');
  process.exit(2);
}

const postPath = resolve(`src/content/posts/${slug}.mdx`);
const errors = [];
if (!existsSync(postPath)) errors.push(`missing post: ${postPath}`);
if (errors.length > 0) {
  console.error(`verify-post: ${slug} failed`);
  for (const message of errors) console.error(`  - ${message}`);
  process.exit(1);
}

const check = spawnSync(process.execPath, ['scripts/check-post.mjs', slug, '--draft-required'], {
  stdio: 'inherit',
});
if (check.status !== 0) process.exit(check.status ?? 1);

console.log(`verify-post: ${slug} pass (static checks)`);
console.log('Next: orchestrator runs `npm run check` and a batch build; a human reviews before draft:false.');
