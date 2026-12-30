// POST /api/builds/rate {slug, stars}: one rating per visitor per build (a random id in a cookie); rating again changes it.
// A new rating also needs, for its connection and day: no rating of this build yet, fewer than LIMITS.ratingsPerDay in all,
// and the site under LIMITS.siteRatings new ones today. The check and the write are one statement, so requests sent at the
// same moment cannot slip past it. Answers with that build's numbers.
import { Refusal, answer, json, stats, today, visitorCookie, visitorOf, withDb, writeFor } from '../store';
import { LIMITS, cleanStars } from '../rules';

export async function POST(req: Request) {
  return answer(async () => {
    const { input, slug, here } = await writeFor(req, LIMITS.request, 'Rate');
    const stars = cleanStars(input.stars);
    if (stars === null) throw new Refusal(400, 'Pick 1 to 5 stars.');
    const known = visitorOf(req);
    const visitor = known ?? crypto.randomUUID();
    const now = new Date().toISOString(), day = today();
    return withDb(async d => {
      const r = await d.prepare(`INSERT INTO build_ratings (slug, visitor, stars, day_ip, created_at, updated_at)
        SELECT ?1, ?2, ?3, ?4, ?5, ?5
        WHERE EXISTS (SELECT 1 FROM build_ratings WHERE slug = ?1 AND visitor = ?2)
           OR (NOT EXISTS (SELECT 1 FROM build_ratings WHERE day_ip = ?4 AND slug = ?1)
               AND (SELECT COUNT(*) FROM build_ratings WHERE day_ip = ?4) < ?6
               AND (SELECT COUNT(*) FROM build_ratings WHERE created_at >= ?7) < ?8)
        ON CONFLICT (slug, visitor) DO UPDATE SET stars = excluded.stars, updated_at = excluded.updated_at`)
        .bind(slug, visitor, stars, here, now, LIMITS.ratingsPerDay, day, LIMITS.siteRatings).run();
      if (!r.meta.changes) {
        const why = await d.prepare(`SELECT COALESCE(SUM(slug = ?1), 0) AS here, COUNT(*) AS n FROM build_ratings WHERE day_ip = ?2`).bind(slug, here).first<{ here: number; n: number }>();
        if (why?.here) throw new Refusal(429, 'This build already has a rating from here today.');
        if ((why?.n ?? 0) >= LIMITS.ratingsPerDay) throw new Refusal(429, 'Too many ratings from here today. Try again tomorrow.');
        throw new Refusal(429, 'Ratings are closed for today. Try again tomorrow.');
      }
      const all = await stats(d, visitor);
      return json(200, { build: all[slug] }, known ? {} : { 'set-cookie': visitorCookie(visitor, req) });
    });
  });
}
