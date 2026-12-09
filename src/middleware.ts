import { defineMiddleware } from 'astro:middleware';

// Pages built ahead of time get this header from public/_headers. This covers
// the ones rendered on request (/contact, /keystatic) on the workers.dev preview.
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (context.url.hostname.endsWith('.workers.dev')) {
    response.headers.set('X-Robots-Tag', 'noindex');
  }
  return response;
});
