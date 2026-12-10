// @ts-check
import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import cloudflare from '@astrojs/cloudflare';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, readFileSync } from 'node:fs';

const site = 'https://www.babatundetaiwo.com';

// Last-modified dates for the sitemap, read from the content files: posts
// (Updated, else Published) and the Now page. Search engines use them to
// decide what to recrawl.
/** @param {string} file */
const frontmatter = (file) => readFileSync(file, 'utf8').split('---')[1] ?? '';
/** @param {string} fm @param {string} name */
const field = (fm, name) => fm.match(new RegExp(`^${name}:\\s*['"]?([0-9-]+)`, 'm'))?.[1];
/** @type {Map<string, string>} */
const lastmod = new Map();
for (const name of readdirSync('src/content/posts')) {
  const fm = frontmatter(`src/content/posts/${name}`);
  const date = field(fm, 'updated') ?? field(fm, 'date');
  if (date) lastmod.set(`/writing/${name.replace(/\.mdoc$/, '')}`, date);
}
const nowUpdated = field(frontmatter('src/content/now/index.mdoc'), 'updated');
if (nowUpdated) lastmod.set('/now', nowUpdated);

// `astro dev` runs on Node: Keystatic needs it to save local files and to
// create its GitHub app (in workerd it can do neither). Builds, previews and
// deploys use Cloudflare.
const isDev = process.argv.includes('dev');

// Pages are prerendered. Only /contact (the form) and the Keystatic admin
// (/keystatic) run on request, on Cloudflare.
export default defineConfig({
  site,
  // One URL per page, without a trailing slash, to match every internal link.
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    react(),
    markdoc(),
    keystatic(),
    sitemap({
      filter: (page) => !page.includes('/keystatic') && !page.includes('/api/'),
      serialize: (item) => {
        const date = lastmod.get(new URL(item.url).pathname);
        return date ? { ...item, lastmod: new Date(date).toISOString() } : item;
      },
    }),
  ],
  adapter: isDev ? node({ mode: 'standalone' }) : cloudflare(),
  // Nothing uses Astro sessions, so the Worker needs no KV namespace.
  session: false,
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Keystatic GitHub mode (see README). Secrets on Cloudflare; the slug is public.
      KEYSTATIC_GITHUB_CLIENT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      KEYSTATIC_GITHUB_CLIENT_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      KEYSTATIC_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      PUBLIC_KEYSTATIC_GITHUB_APP_SLUG: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
