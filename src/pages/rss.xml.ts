import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, getSite } from '../lib/content';

export async function GET(context: APIContext) {
  const site = await getSite();
  const posts = await getPosts({ includeDrafts: false });
  return rss({
    title: `${site.fullName}: writing`,
    description: site.lead,
    site: context.site ?? 'https://www.babatundetaiwo.com',
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary ?? undefined,
      link: `/writing/${post.id}/`,
      categories: post.data.tags,
    })),
    customData: '<language>en-gb</language>',
  });
}
