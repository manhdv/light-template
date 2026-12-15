import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, type Category } from '../site.config';

export type Post = CollectionEntry<'posts'>;

/** A post is visible when it is not a draft, and samples are gated to dev/preview. */
export function isPublished(post: Post): boolean {
  if (post.data.draft) return false;
  if (post.data.sample) {
    return import.meta.env.DEV || import.meta.env.PUBLIC_SHOW_SAMPLES === 'true';
  }
  return true;
}

/** Newest first, then alphabetical for stable ordering. */
export function sortPosts(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => {
    const delta = b.data.pubDate.getTime() - a.data.pubDate.getTime();
    return delta !== 0 ? delta : a.data.title.localeCompare(b.data.title, 'vi');
  });
}

/**
 * The single source of truth for what is visible. Every page, feed, sitemap
 * and search surface must derive its list from this function.
 */
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', isPublished);
  return sortPosts(posts);
}

export async function getPostsByCategory(category: Category): Promise<Post[]> {
  const posts = await getPublishedPosts();
  return posts.filter((post) => post.data.category === category);
}

export async function getPostsByTag(tag: string): Promise<Post[]> {
  const posts = await getPublishedPosts();
  return posts.filter((post) => post.data.tags.includes(tag));
}

export function getTags(posts: Post[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return new Map([...counts.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

export function getCategoryCounts(posts: Post[]): Map<Category, number> {
  const counts = new Map<Category, number>();
  for (const category of CATEGORIES) counts.set(category, 0);
  for (const post of posts) {
    counts.set(post.data.category, (counts.get(post.data.category) ?? 0) + 1);
  }
  return counts;
}

/** Categories that currently have at least one published post, in config order. */
export function getActiveCategories(posts: Post[]): Category[] {
  const counts = getCategoryCounts(posts);
  return CATEGORIES.filter((category) => (counts.get(category) ?? 0) > 0);
}

/** Newest `updatedDate ?? pubDate` across posts, or null when there are none. */
export function getNewestUpdate(posts: Post[]): Date | null {
  if (posts.length === 0) return null;
  return posts.reduce<Date>((latest, post) => {
    const date = post.data.updatedDate ?? post.data.pubDate;
    return date > latest ? date : latest;
  }, posts[0].data.updatedDate ?? posts[0].data.pubDate);
}

export function getAdjacentPosts(
  posts: Post[],
  current: Post,
): { previous: Post | null; next: Post | null } {
  const index = posts.findIndex((post) => post.id === current.id);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: posts[index + 1] ?? null,
    next: posts[index - 1] ?? null,
  };
}

export function pageCount(total: number, perPage: number): number {
  return Math.max(1, Math.ceil(total / perPage));
}

export function paginate<T>(items: T[], perPage: number): T[][] {
  if (items.length === 0) return [[]];
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += perPage) {
    pages.push(items.slice(i, i + perPage));
  }
  return pages;
}
