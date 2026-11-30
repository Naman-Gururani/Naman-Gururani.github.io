import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Published posts, newest first; posts from the same day in a fixed order. */
export async function publishedPosts(): Promise<Post[]> {
  return (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || a.id.localeCompare(b.id),
  );
}

/** Minutes to read at 200 words a minute, never less than one. */
export function readingMinutes(post: Post): number {
  const words = (post.body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** '28 Nov 2026', as the résumé's tiles write it, or '28 November 2026' with
 *  `long`. Spelled out here, not left to locale data, which writes "Sept".
 *  Frontmatter dates are UTC midnights, so they are read in UTC. */
export function fmtDate(d: Date, month: 'short' | 'long' = 'short'): string {
  return `${d.getUTCDate()} ${(month === 'long' ? LONG : SHORT)[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** 'YYYY-MM-DD', for <time datetime>. */
export const isoDate = (d: Date): string => d.toISOString().slice(0, 10);
