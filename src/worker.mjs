import { handleFeedback } from './shows-feedback.mjs';
import { serveEventPreview } from './shows-share.mjs';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let response;
    if (url.pathname.startsWith('/api/shows/feedback')) {
      response = await handleFeedback(request, env);
    } else if (url.pathname === '/' && request.method === 'GET' && url.searchParams.has('event')) {
      response = await serveEventPreview(request, env);
    } else {
      response = await env.ASSETS.fetch(request);
    }
    const headers = new Headers(response.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('X-Frame-Options', 'SAMEORIGIN');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    if (url.hostname !== 'shows.city') headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(response.body, {status:response.status, statusText:response.statusText, headers});
  }
};
