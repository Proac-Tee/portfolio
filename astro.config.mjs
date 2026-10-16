// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// Pages are prerendered. Only the Keystatic admin (/keystatic) and its API
// run on demand, which is why an adapter is set. Swap `node` for the host's
// adapter (Cloudflare, Vercel, Netlify) when deploying.
export default defineConfig({
  site: 'https://www.babatundetaiwo.com',
  integrations: [react(), markdoc(), keystatic()],
  adapter: node({ mode: 'standalone' }),
  vite: {
    plugins: [tailwindcss()],
  },
});
