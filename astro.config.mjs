// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { rehypeWrapTables } from './src/lib/rehype-wrap-tables.mjs';
import { rehypePagefindIgnoreMath } from './src/lib/rehype-pagefind-math.mjs';
import { SITE_META } from './src/site.meta.mjs';
import { existsSync, readFileSync } from 'node:fs';

const distDir = new URL('./dist/', import.meta.url);

/**
 * The style guide lives at /_styleguide/ in development, and in a production
 * build only when PUBLIC_STYLEGUIDE=true. It is `noindex` and excluded from the
 * sitemap by the filter below.
 */
/** @returns {import('astro').AstroIntegration} */
function styleguidePreview() {
  return {
    name: 'light-styleguide-preview',
    hooks: {
      'astro:config:setup': ({ command, injectRoute }) => {
        if (command === 'dev' || process.env.PUBLIC_STYLEGUIDE === 'true') {
          injectRoute({ pattern: '/_styleguide', entrypoint: './src/styleguide.astro' });
        }
      },
    },
  };
}

/**
 * Exclude any page that shipped a `noindex` robots meta tag from the sitemap.
 * The sitemap integration runs at `astro:build:done`, after the HTML is on disk,
 * so the built page is the single source of truth for indexability (tag pages
 * with fewer than three posts, /search/, /404, legal pages, previews).
 *
 * @param {string} page
 */
function indexableOnly(page) {
  try {
    const { pathname } = new URL(page);
    const file = new URL(`.${pathname}index.html`, distDir);
    if (!existsSync(file)) return true;
    const html = readFileSync(file, 'utf8');
    return !/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html);
  } catch {
    return true;
  }
}

export default defineConfig({
  site: SITE_META.url,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    styleguidePreview(),
    mdx(),
    sitemap({
      filter: indexableOnly,
    }),
  ],
  markdown: {
    // Astro 7 defaults to the Sätteri processor. The site spec calls for
    // remark-math + rehype-katex, so opt into the unified pipeline explicitly.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        [rehypeKatex, { strict: false, output: 'htmlAndMathml' }],
        rehypePagefindIgnoreMath,
        rehypeWrapTables,
      ],
    }),
    shikiConfig: {
      theme: 'css-variables',
      wrap: true,
    },
  },
  vite: {
    build: {
      // Keep CSS as one small file; Astro inlines it when it is cheaper.
      cssMinify: true,
    },
  },
});
