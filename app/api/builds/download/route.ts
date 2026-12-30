// GET /api/builds/download?slug=<build>: counts the download, then sends the browser to the build's .zip. One connection
// counts once a day, and crawlers, link previews and prefetches not at all. Nothing ever stops the download itself: if it
// cannot be counted (no database, no salt set, a preview build on the live site), the browser still gets the file.
import { CATALOG, dayVisitor, tidyUp, today, withDb, writable } from '../store';
import { isBot } from '../rules';

export async function GET(req: Request) {
  const entry = CATALOG.get(new URL(req.url).searchParams.get('slug') ?? '');
  if (!entry) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const purpose = `${req.headers.get('sec-purpose') ?? ''} ${req.headers.get('purpose') ?? ''}`;
  if (req.method === 'GET' && writable(entry.slug) && !isBot(req.headers.get('user-agent')) && !/prefetch|prerender/i.test(purpose)) {
    try {
      const visitor = await dayVisitor(req);
      if (visitor) await withDb(d => d.batch([
        d.prepare('INSERT OR IGNORE INTO build_downloads (slug, day, visitor) VALUES (?, ?, ?)').bind(entry.slug, today(), visitor),
        ...tidyUp(d),
      ]));
    } catch (e) { console.error('builds download count', e); }
  }
  return new Response(null, { status: 302, headers: { location: entry.zip, 'cache-control': 'no-store' } });
}
