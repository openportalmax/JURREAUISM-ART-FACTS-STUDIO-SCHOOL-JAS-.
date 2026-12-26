import { publicHome, publicPage } from './public-site.js';

// The Node server owns all private data. This Worker serves public pages only.
const stylesheets = new Set(['/design-tokens.css', '/styles.css', '/public-site.css']);
const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
};

function page(request, status, html) {
  return new Response(request.method === 'HEAD' ? null : html, { status, headers });
}

function unavailable(request) {
  return page(request, 503, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Workspace unavailable — JAS</title><link rel="stylesheet" href="/design-tokens.css"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/public-site.css"></head><body><main class="section-wrap"><h1>Workspace unavailable</h1><p>The private workspace is not connected in this environment.</p><p><a href="/">Return to JAS</a></p></main></body></html>`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/api' || path.startsWith('/api/')) {
      return new Response(request.method === 'HEAD' ? null : JSON.stringify({ error: 'The private workspace is not connected in this environment.' }), {
        status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
      });
    }
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    if (path === '/workspace' || path === '/workspace.html' || path === '/commerce' || path === '/commerce.html') return unavailable(request);
    if (stylesheets.has(path)) return env.ASSETS.fetch(request);
    if (path === '/' || path === '/index.html') {
      const asset = await env.ASSETS.fetch(new Request(new URL('/index.html', request.url)));
      if (!asset.ok) return unavailable(request);
      return page(request, 200, publicHome(await asset.text()));
    }
    const markup = publicPage(path, url.searchParams);
    return markup ? page(request, 200, markup) : page(request, 404, 'Not found');
  }
};
