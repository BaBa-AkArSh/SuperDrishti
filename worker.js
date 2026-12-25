// Only job: read a tmpfiles.org preview page and return the direct image link.
// Images never pass through here, nothing is stored, no key needed.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/direct') return env.ASSETS.fetch(request);
    const reply = (status, data) => Response.json(data, { status, headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } });
    const page = url.searchParams.get('page') || '';
    if (!/^https:\/\/tmpfiles\.org\/[\w-]+\/[\w.-]+$/.test(page)) return reply(400, { error: 'Not a tmpfiles page.' });
    const html = await (await fetch(page)).text();
    const found = html.match(/(?:https?:\/\/tmpfiles\.org)?\/dl\/[^"'<>\s]+/)?.[0];
    return found ? reply(200, { url: new URL(found, page).href.replace(/^http:/, 'https:') }) : reply(404, { error: 'No direct link on that page.' });
  }
};
