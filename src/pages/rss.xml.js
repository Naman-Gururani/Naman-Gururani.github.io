import rss from '@astrojs/rss';
import { publishedPosts } from '../lib/posts';

export async function GET(context) {
  const posts = await publishedPosts();
  return rss({
    title: 'Naman Gururani’s blog',
    description:
      'Long write-ups by Naman Gururani of things he has built: how they work, and why they are built that way.',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `/blog/${post.id}/`,
      categories: post.data.tags,
    })),
  });
}
