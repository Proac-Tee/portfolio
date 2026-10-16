import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

// Pages read content through Keystatic, so whatever is saved in /keystatic
// is what the site shows. Pages are prerendered; the dev server re-reads on refresh.
const reader = createReader(process.cwd(), keystaticConfig);

export async function getSite() {
  const site = await reader.singletons.site.readOrThrow();
  return site;
}

export async function getProjects() {
  const all = await reader.collections.projects.all();
  return all
    .map(({ slug, entry }) => ({ slug, ...entry }))
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
    .map((p, i) => ({ ...p, designator: `U${i + 1}` }));
}

export type Project = Awaited<ReturnType<typeof getProjects>>[number];

export async function getRoles() {
  const all = await reader.collections.roles.all();
  return all
    .map(({ slug, entry }) => ({ slug, ...entry }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export const kindLabel: Record<string, string> = {
  product: 'Product',
  library: 'Library',
  ai: 'AI product',
  hardware: 'Hardware',
};
