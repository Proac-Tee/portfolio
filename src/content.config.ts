import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Keystatic (/keystatic) edits these files; Astro reads them here at build time.
// Reading through content collections works on any host, including the
// Cloudflare runtime that serves /contact on request.
// Keep each schema in step with keystatic.config.ts.

const text = z.string().nullish();
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((v) => v ?? []);

const site = defineCollection({
  loader: glob({ pattern: 'index.yaml', base: './src/content/site' }),
  schema: z.object({
    firstName: z.string(),
    lastName: z.string(),
    location: z.string(),
    available: z.boolean().default(false),
    availableText: text,
    tagline: z.string(),
    statement: z.string(),
    lead: z.string(),
    intro: z.string(),
    learning: text,
    bugs: text,
    email: z.string(),
    linkedin: text,
    github: text,
    cv: text,
    testPoints: list(z.object({ value: z.string(), label: z.string() })),
    workIntro: text,
    aboutHeadline: text,
    aboutBody: text,
    memberships: list(z.string()),
    contactPageHeading: z.string().default('Say hello'),
    contactPageIntro: z.string(),
    portrait: text,
    jobTitle: z.string().default('Software engineer'),
    education: list(z.string()),
    worksFor: list(z.object({ name: z.string(), url: text })),
  }),
});

const now = defineCollection({
  loader: glob({ pattern: 'index.mdoc', base: './src/content/now' }),
  schema: z.object({ updated: z.coerce.date() }),
});

const posts = defineCollection({
  loader: glob({ pattern: '*.mdoc', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().nullish(),
    summary: text,
    draft: z.boolean().default(true),
    tags: list(z.string()),
    series: text,
    seriesNumber: z.number().int().nullish(),
    cover: text,
    coverAlt: text,
  }),
});

const series = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/series' }),
  schema: z.object({
    title: z.string(),
    statement: z.string(),
    description: z.string(),
    cadence: text,
    parts: list(
      z.object({
        name: z.string(),
        episodes: list(z.object({ number: z.number().int(), title: z.string() })),
      }),
    ),
    resources: list(z.object({ label: z.string(), url: z.string() })),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/projects' }),
  schema: z.object({
    name: z.string(),
    order: z.number().default(99),
    featured: z.boolean().default(true),
    kind: z.enum(['product', 'library', 'ai', 'hardware']).default('product'),
    year: text,
    summary: z.string(),
    stack: list(z.string()),
    role: text,
    company: text,
    links: list(z.object({ label: z.string(), url: z.string() })),
    heroImage: text,
    heroAlt: text,
    results: list(z.object({ tag: text, value: z.string(), label: z.string() })),
    problemHeading: text,
    problemLead: text,
    problemBody: text,
    buildHeading: text,
    parts: list(z.object({ title: z.string(), body: z.string() })),
    schematicHeading: text,
    schematic: text,
    schematicCaption: text,
    gallery: list(z.object({ image: text, caption: text, tall: z.boolean().default(false) })),
    lessons: list(z.string()),
  }),
});

const roles = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/roles' }),
  schema: z.object({
    company: z.string(),
    start: z.coerce.string(),
    order: z.number().default(0),
    current: z.boolean().default(false),
    summary: z.string(),
  }),
});

export const collections = { site, now, posts, series, projects, roles };
