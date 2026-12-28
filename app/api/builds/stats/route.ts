// GET /api/builds/stats: every build's downloads, ratings (the average once there are enough) and comment count, and this
// visitor's own ratings. Read by the list's cards and each build's page; it reads one small totals row per build.
import { answer, json, stats, visitorOf, withDb } from '../store';

export async function GET(req: Request) {
  return answer(async () => json(200, { builds: await withDb(d => stats(d, visitorOf(req))) }));
}
