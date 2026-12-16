import { serveShows } from './worker.mjs';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const loopback = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    const workersPreview = url.protocol === 'https:' && /^(?:shows-city-preview|pr-[1-9][0-9]*-shows-city)\.[a-z0-9-]+\.workers\.dev$/.test(url.hostname);
    if (!loopback && !workersPreview) {
      return new Response('Not found', { status: 404, headers: { 'X-Robots-Tag': 'noindex, nofollow' } });
    }
    return serveShows(request, { ASSETS: env.ASSETS }, { review: true });
  }
};
