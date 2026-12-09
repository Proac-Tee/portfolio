import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

// Pages read content through Astro content collections (src/content.config.ts).
// Keystatic writes the same files, so what is saved in /keystatic is what shows.

export async function getSite() {
  const entry = await getEntry('site', 'index');
  if (!entry) throw new Error('Missing src/content/site/index.yaml');
  const site = entry.data;
  return { ...site, fullName: `${site.firstName} ${site.lastName}` };
}
export type Site = Awaited<ReturnType<typeof getSite>>;

export type Post = CollectionEntry<'posts'>;

/** Newest first. Drafts show only while you run the site locally. */
export async function getPosts({ includeDrafts = import.meta.env.DEV } = {}) {
  const posts = await getCollection('posts', ({ data }) => includeDrafts || !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export type Episode = {
  number: number;
  title: string;
  part: string;
  post: Post | undefined;
  status: 'published' | 'next' | 'soon';
};

/** A series with its planned episodes, each matched to its published post. */
export async function getSeries(id: string) {
  const entry = await getEntry('series', id);
  if (!entry) return undefined;
  const posts = (await getPosts()).filter((p) => p.data.series === id);
  let nextMarked = false;
  const parts = entry.data.parts.map((part) => ({
    name: part.name,
    episodes: part.episodes.map((ep): Episode => {
      const post = posts.find((p) => p.data.seriesNumber === ep.number);
      let status: Episode['status'] = post ? 'published' : 'soon';
      if (!post && !nextMarked) {
        status = 'next';
        nextMarked = true;
      }
      return { ...ep, title: post?.data.title ?? ep.title, part: part.name, post, status };
    }),
  }));
  const episodes = parts.flatMap((p) => p.episodes);
  return {
    id,
    ...entry.data,
    parts,
    episodes,
    published: episodes.filter((e) => e.post).length,
    total: episodes.length,
  };
}
export type Series = NonNullable<Awaited<ReturnType<typeof getSeries>>>;

export async function getProjects() {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => a.data.order - b.data.order);
}
export type Project = CollectionEntry<'projects'>;

/** Newest first. */
export async function getRoles() {
  const roles = await getCollection('roles');
  return roles.sort((a, b) => b.data.order - a.data.order);
}

const utc = { timeZone: 'UTC' } as const;

/** "8 December 2026" */
export const longDate = (d: Date) => d.toLocaleDateString('en-GB', { ...utc, day: 'numeric', month: 'long', year: 'numeric' });
/** "8 Dec" */
export const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { ...utc, day: 'numeric', month: 'short' });
/** "2026-12-08" */
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export function readingTime(text: string | undefined) {
  return Math.max(1, Math.round((text ?? '').split(/\s+/).length / 220));
}

/** "02" */
export const pad = (n: number) => String(n).padStart(2, '0');

export const kindLabel: Record<string, string> = {
  product: 'product',
  library: 'library',
  ai: 'AI product',
  hardware: 'hardware',
};
