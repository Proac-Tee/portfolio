// schema.org structured data, so search engines know who wrote what.
// Layout.astro always adds the person; pages add the rest.
import type { Post, Site } from './content';

type Base = URL | undefined;
const abs = (path: string, base: Base) => new URL(path, base).href;

export const personId = (base: Base) => abs('/#person', base);

export function person(site: Site, base: Base) {
  return {
    '@type': 'Person',
    '@id': personId(base),
    name: site.fullName,
    url: abs('/', base),
    jobTitle: 'Software engineer',
    homeLocation: { '@type': 'Place', name: 'London, United Kingdom' },
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'University of Essex' },
      { '@type': 'CollegeOrUniversity', name: 'Bells University of Technology' },
    ],
    worksFor: {
      '@type': 'Organization',
      name: 'Coniungo Labs',
      url: 'https://coniungolabs.com',
      founder: { '@id': personId(base) },
    },
    sameAs: [site.github, site.linkedin].filter(Boolean),
  };
}

export function website(site: Site, base: Base) {
  return {
    '@type': 'WebSite',
    '@id': abs('/#website', base),
    url: abs('/', base),
    name: site.fullName,
    description: site.lead ?? undefined,
    inLanguage: 'en-GB',
    publisher: { '@id': personId(base) },
  };
}

export function blogPosting(post: Post, url: string, base: Base, seriesName?: string) {
  const d = post.data;
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: d.title,
    description: d.summary ?? undefined,
    datePublished: d.date.toISOString(),
    dateModified: (d.updated ?? d.date).toISOString(),
    inLanguage: 'en-GB',
    author: { '@id': personId(base) },
    publisher: { '@id': personId(base) },
    keywords: d.tags.length ? d.tags.join(', ') : undefined,
    image: d.cover ? abs(d.cover, base) : abs('/og.png', base),
    ...(seriesName && { isPartOf: { '@type': 'CreativeWorkSeries', name: seriesName, url: abs('/go', base) } }),
  };
}

export function breadcrumbs(items: { name: string; path: string }[], base: Base) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: abs(item.path, base),
    })),
  };
}
