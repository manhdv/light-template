import { readFile } from 'node:fs/promises';

/**
 * Load a JSON data file from src/data/<post-slug>/ at build time.
 * Chart data lives next to the post it belongs to so the source is obvious.
 */
export async function loadData<T>(postSlug: string, file: string): Promise<T> {
  if (postSlug.includes('..') || file.includes('..') || file.startsWith('/')) {
    throw new Error(`Refusing to load data outside src/data: ${postSlug}/${file}`);
  }
  const url = new URL(`../data/${postSlug}/${file}`, import.meta.url);
  const contents = await readFile(url, 'utf8');
  return JSON.parse(contents) as T;
}
