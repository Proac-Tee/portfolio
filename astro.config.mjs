// @ts-check
import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

const site = 'https://www.babatundetaiwo.com';

// Pages are prerendered. Only /contact (the form) and the Keystatic admin
// (/keystatic) run on request, on Cloudflare.
export default defineConfig({
  site,
  integrations: [
    react(),
    markdoc(),
    keystatic(),
    sitemap({
      customPages: [`${site}/contact`],
      filter: (page) => !page.includes('/keystatic'),
    }),
  ],
  adapter: cloudflare(),
  // Nothing uses Astro sessions, so the Worker needs no KV namespace.
  session: false,
  env: {
    schema: {
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      CONTACT_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
