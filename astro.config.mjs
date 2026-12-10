// @ts-check
import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import cloudflare from '@astrojs/cloudflare';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

const site = 'https://www.babatundetaiwo.com';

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
