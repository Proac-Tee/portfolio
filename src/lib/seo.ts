// schema.org structured data, so search engines know who wrote what.
// Layout.astro always adds the person; pages add the rest. The facts about
// you (job title, education, companies) are edited in Keystatic → Site settings.
import type { Post, Project, Site } from './content';

type Base = URL | undefined;
const abs = (path: string, base: Base) => new URL(path, base).href;

export const personId = (base: Base) => abs('/#person', base);

export function person(site: Site, base: Base) {
  return {
    '@type': 'Person',
    '@id': personId(base),
    name: site.fullName,
    givenName: site.firstName,
    familyName: site.lastName,
    url: abs('/', base),
    description: site.lead,
    jobTitle: site.jobTitle,
    ...(site.portrait && { image: abs(site.portrait, base) }),
    homeLocation: { '@type': 'Place', name: site.location.split('·')[0]?.trim() },
    ...(site.education.length > 0 && {
      alumniOf: site.education.map((name) => ({ '@type': 'CollegeOrUniversity', name })),
    }),
    ...(site.worksFor.length > 0 && {
      worksFor: site.worksFor.map((org) => ({ '@type': 'Organization', name: org.name, ...(org.url && { url: org.url }) })),
    }),
    sameAs: [site.github, site.linkedin].filter(Boolean),
  };
}

export function website(site: Site, base: Base) {
  return {
    '@type': 'WebSite',
    '@id': abs('/#website', base),
    url: abs('/', base),
    name: site.fullName,
    description: site.lead,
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

/** The writing index: a blog with its published posts. */
export function blog(site: Site, posts: Post[], base: Base) {
  return {
    '@type': 'Blog',
    '@id': abs('/writing#blog', base),
    url: abs('/writing', base),
    name: `${site.fullName}: writing`,
    inLanguage: 'en-GB',
    author: { '@id': personId(base) },
    blogPost: posts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.data.title,
      url: abs(`/writing/${p.id}`, base),
      datePublished: p.data.date.toISOString(),
    })),
  };
}

/** A list page (Work): the items it links to, in order. */
export function collectionPage(name: string, path: string, items: { name: string; path: string }[], base: Base) {
  return {
    '@type': 'CollectionPage',
    url: abs(path, base),
    name,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, url: abs(item.path, base) })),
    },
  };
}

/** One project write-up. */
export function project(p: Project, base: Base) {
  const d = p.data;
  const url = abs(`/work/${p.id}`, base);
  return {
    '@type': 'CreativeWork',
    '@id': `${url}#work`,
    url,
    name: d.name,
    description: d.summary,
    creator: { '@id': personId(base) },
    ...(d.stack.length > 0 && { keywords: d.stack.join(', ') }),
    ...(d.heroImage && { image: abs(d.heroImage, base) }),
    ...(d.links.length > 0 && { sameAs: d.links.map((l) => l.url) }),
  };
}

/** The Go from zero series page. */
export function series(name: string, description: string, path: string, base: Base) {
  return {
    '@type': 'CreativeWorkSeries',
    url: abs(path, base),
    name,
    description,
    inLanguage: 'en-GB',
    author: { '@id': personId(base) },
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
