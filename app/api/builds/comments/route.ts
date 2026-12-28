// GET /api/builds/comments?slug=<build>[&before=<id>]: its comments, newest first, LIMITS.page at a time.
// POST /api/builds/comments {slug, name, body, hp}: a comment, live at once (Balram deletes any that should not stay, on
// /prototype/builds-admin). "hp" is a field people never see; a bot that fills it in is told it worked and nothing is kept.
// For one connection: LIMITS.burst comments in LIMITS.burstMinutes, LIMITS.perDay in a day, never the same one twice on a
// build; for the site, LIMITS.siteComments a day. The checks and the write are one statement, so requests sent at the same
// moment cannot slip past them.
import { Refusal, answer, json, tidyUp, toComment, today, withDb, writeFor, CATALOG } from '../store';
import { LIMITS, cleanBody, cleanName } from '../rules';

type Row = { id: number; name: string; body: string; created_at: string };

export async function GET(req: Request) {
  return answer(async () => {
    const q = new URL(req.url).searchParams;
    const slug = q.get('slug') ?? '';
    if (!CATALOG.has(slug)) throw new Refusal(404, 'That build is not here.');
    const before = Number(q.get('before') ?? 0);
    const cursor = Number.isInteger(before) && before > 0 ? before : Number.MAX_SAFE_INTEGER;
    const { results } = await withDb(d => d.prepare('SELECT id, name, body, created_at FROM build_comments WHERE slug = ? AND id < ? ORDER BY id DESC LIMIT ?')
      .bind(slug, cursor, LIMITS.page + 1).all<Row>());
    return json(200, { comments: results.slice(0, LIMITS.page).map(toComment), more: results.length > LIMITS.page });
  });
}

export async function POST(req: Request) {
  return answer(async () => {
    const { input, slug, here } = await writeFor(req, LIMITS.request, 'Comment');
    const name = cleanName(input.name), text = cleanBody(input.body);
    if (!name.ok) throw new Refusal(400, name.error);
    if (!text.ok) throw new Refusal(400, text.error);
    const createdAt = new Date().toISOString();
    if (typeof input.hp === 'string' && input.hp.trim()) return json(201, { comment: { id: 0, name: name.value, body: text.value, createdAt } });
    const day = today(), since = new Date(Date.now() - LIMITS.burstMinutes * 60_000).toISOString();
    return withDb(async d => {
      const r = await d.prepare(`INSERT INTO build_comments (slug, name, body, day_ip, created_at)
        SELECT ?1, ?2, ?3, ?4, ?5
        WHERE NOT EXISTS (SELECT 1 FROM build_comments WHERE day_ip = ?4 AND slug = ?1 AND body = ?3)
          AND (SELECT COUNT(*) FROM build_comments WHERE day_ip = ?4 AND created_at > ?6) < ?7
          AND (SELECT COUNT(*) FROM build_comments WHERE day_ip = ?4 AND created_at >= ?8) < ?9
          AND (SELECT COUNT(*) FROM build_comments WHERE created_at >= ?8) < ?10`)
        .bind(slug, name.value, text.value, here, createdAt, since, LIMITS.burst, day, LIMITS.perDay, LIMITS.siteComments).run();
      if (!r.meta.changes) {
        const why = await d.prepare(`SELECT COALESCE(SUM(slug = ?1 AND body = ?2), 0) AS same, COALESCE(SUM(created_at > ?3), 0) AS recent, COUNT(*) AS n
          FROM build_comments WHERE day_ip = ?4`).bind(slug, text.value, since, here).first<{ same: number; recent: number; n: number }>();
        if (why?.same) throw new Refusal(409, 'You have already posted that.');
        if ((why?.recent ?? 0) >= LIMITS.burst) throw new Refusal(429, 'That is a lot of comments at once. Try again in a few minutes.');
        if ((why?.n ?? 0) >= LIMITS.perDay) throw new Refusal(429, 'That is all the comments from here for today. Try again tomorrow.');
        throw new Refusal(429, 'Comments are closed for today. Try again tomorrow.');
      }
      await d.batch(tidyUp(d)).catch(e => console.error('builds tidy', e));
      return json(201, { comment: { id: r.meta.last_row_id, name: name.value, body: text.value, createdAt } });
    });
  });
}
