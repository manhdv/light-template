/**
 * Copy KaTeX's stylesheet and fonts into public/katex/.
 *
 * The site loads /katex/katex.min.css with a <link> only on posts whose
 * frontmatter sets `math: true`, so math pages pay for KaTeX and the rest do
 * not. Run after upgrading katex: `node scripts/copy-katex.mjs`.
 */
import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve('katex/dist/katex.min.css'));
const target = new URL('../public/katex/', import.meta.url);

await rm(new URL('./fonts/', target), { recursive: true, force: true });
await mkdir(new URL('./fonts/', target), { recursive: true });
await copyFile(join(dist, 'katex.min.css'), new URL('./katex.min.css', target));

// Only WOFF2 is needed by every browser the site supports; skip woff/ttf.
const fonts = (await readdir(join(dist, 'fonts'))).filter((file) => file.endsWith('.woff2'));
for (const font of fonts) {
  await copyFile(join(dist, 'fonts', font), new URL(`./fonts/${font}`, target));
}
console.log(`Copied KaTeX CSS and ${fonts.length} WOFF2 fonts to public/katex/`);
