import { defineMiddleware } from 'astro:middleware';

// Pages built ahead of time get their headers from public/_headers. This
// covers the ones rendered on request (/contact, /keystatic, /api).
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const { hostname, pathname } = context.url;
  // The workers.dev address is a preview, and the editor is private: keep
  // both out of search results.
  if (hostname.endsWith('.workers.dev') || pathname.startsWith('/keystatic') || pathname.startsWith('/api/')) {
    response.headers.set('X-Robots-Tag', 'noindex');
  }
  return response;
});
