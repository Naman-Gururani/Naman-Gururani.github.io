import rss from '@astrojs/rss';
import { publishedPosts } from '../lib/posts';

// No dates on the items: the blog shows none, here or on its pages
// (Naman, 1 Dec 2026). The items still come newest first.
export async function GET(context) {
  const posts = await publishedPosts();
  return rss({
    title: 'Naman Gururani’s blog',
    description:
      'Long write-ups by Naman Gururani of things he has built: how they work, and why they are built that way.',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      link: `/blog/${post.id}/`,
      categories: post.data.tags,
    })),
  });
}
