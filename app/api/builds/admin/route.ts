// Balram's view of the builds' numbers and comments (the page is /prototype/builds-admin). Every request needs the key set
// on the host as BUILDS_ADMIN_KEY (32 characters or more), sent as "Authorization: Bearer <key>"; with no key set, it is shut.
// GET: each build's downloads, ratings (the plain average, however few) and comments, and the latest 500 comments. Comments
// sent today from one connection share a "sender" number (1, 2, ...), so a flood can go in one step; no hash is sent.
// DELETE ?id=<comment>: removes that comment for good. ?id=<comment>&sender=1: removes it and everything sent today from the
// same connection.
import { CATALOG, Refusal, adminKey, answer, counts, json, sameKey, toComment, withDb } from '../store';

async function allowed(req: Request) {
  const key = adminKey();
  if (key.length < 32) throw new Refusal(503, 'The admin view is not available.');
  const sent = /^Bearer (.+)$/.exec(req.headers.get('authorization') ?? '')?.[1] ?? '';
  if (!(await sameKey(sent, key))) throw new Refusal(401, 'That key is not right.');
}

type Row = { id: number; slug: string; name: string; body: string; created_at: string; day_ip: string };

export async function GET(req: Request) {
  return answer(async () => {
    await allowed(req);
    const [c, list] = await withDb(d => Promise.all([
      counts(d),
      d.prepare('SELECT id, slug, name, body, created_at, day_ip FROM build_comments ORDER BY id DESC LIMIT 500').all<Row>(),
    ]));
    const C = new Map(c.results.map(r => [r.slug, r]));
    const builds = [...CATALOG.values()].map(e => {
      const r = C.get(e.slug);
      return { slug: e.slug, name: e.name, preview: e.preview, downloads: r?.downloads ?? 0, ratings: r?.ratings ?? 0,
        average: r?.ratings ? Math.round((r.stars / r.ratings) * 10) / 10 : null, comments: r?.comments ?? 0 };
    });
    const senders = new Map<string, number>(), many = new Map<string, number>();
    for (const r of list.results) if (r.day_ip) many.set(r.day_ip, (many.get(r.day_ip) ?? 0) + 1);
    const comments = list.results.map(r => {
      const n = r.day_ip ? many.get(r.day_ip)! : 1;
      if (n > 1 && !senders.has(r.day_ip)) senders.set(r.day_ip, senders.size + 1);
      return { ...toComment(r), ...(n > 1 ? { sender: senders.get(r.day_ip), fromSender: n } : {}) };
    });
    return json(200, { builds, comments });
  });
}

export async function DELETE(req: Request) {
  return answer(async () => {
    await allowed(req);
    const q = new URL(req.url).searchParams;
    const id = Number(q.get('id'));
    if (!Number.isInteger(id) || id < 1) throw new Refusal(400, 'Which comment?');
    const r = await withDb(d => q.get('sender') === '1'
      ? d.prepare(`DELETE FROM build_comments WHERE id = ?1 OR (day_ip != '' AND day_ip = (SELECT day_ip FROM build_comments WHERE id = ?1)) RETURNING id`).bind(id).all()
      : d.prepare('DELETE FROM build_comments WHERE id = ? RETURNING id').bind(id).all());
    // RETURNING, not meta.changes: changes also counts the rows the count triggers touch.
    const deleted = r.results.length;
    if (!deleted) throw new Refusal(404, 'That comment is already gone.');
    return json(200, { deleted });
  });
}
