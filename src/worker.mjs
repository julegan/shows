import { handleFeedback } from './shows-feedback.mjs';
import { serveEventPreview } from './shows-share.mjs';
import { handleFlyers } from './shows-flyers.mjs';
export { FlyerAdmission } from './flyer-admission.mjs';

export async function serveShows(request, env, { review = false } = {}) {
  const url = new URL(request.url);
  let response;
  if (url.pathname.startsWith('/api/shows/feedback')) {
    response = await handleFeedback(request, env, { review });
  } else if (url.pathname.startsWith('/api/shows/flyers')) {
    response = await handleFlyers(request, env, { review });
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
  if (review || url.hostname !== 'shows.city') headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, {status:response.status, statusText:response.statusText, headers});
}

export default { fetch: (request, env) => serveShows(request, env) };
