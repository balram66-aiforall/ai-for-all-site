/* Downloads, ratings and comments for the builds pages, in the site's database (the DB binding in .openai/hosting.json).
   The tables are drizzle/0001_build_feedback.sql. If the host has not run it, the first query that finds a table missing
   runs it (every statement is CREATE ... IF NOT EXISTS) and tries once more.
   Settings on the host: BUILDS_SALT (required to record anything: 32 random characters or more), BUILDS_ADMIN_KEY (the
   admin view, 32 or more) and BUILDS_PREVIEW_WRITES=1 to let the made-up preview builds take ratings and comments (local
   testing only; on the live site they show their numbers but take no writes).
   No visitor's address is stored: see the migration's header. */
import { env } from 'cloudflare:workers';
import catalog from '../../prototype/builds/data/catalog.json' with { type: 'json' };
import schema from '../../../drizzle/0001_build_feedback.sql?raw';
import { average, network } from './rules';

type Entry = { slug: string; name: string; zip: string; preview: boolean };
// Only these builds take downloads, ratings and comments (scripts/build-builds.mjs writes the list).
export const CATALOG = new Map((catalog as Entry[]).map(c => [c.slug, c]));
export const SLUGS = [...CATALOG.keys()];

export const SCHEMA = schema.split('--> statement-breakpoint').map(s => s.replace(/^\s*--.*$/gm, '').trim()).filter(Boolean);

const vars = env as { DB?: D1Database; BUILDS_ADMIN_KEY?: string; BUILDS_SALT?: string; BUILDS_PREVIEW_WRITES?: string };
const str = (v: unknown) => (typeof v === 'string' ? v : '');

export class Refusal extends Error { constructor(public status: number, message: string) { super(message); } }
const CLOSED = 'Downloads, ratings and comments are not available right now.';

// Runs fn with the database, making the tables first if the host never did.
export async function withDb<T>(fn: (d: D1Database) => Promise<T>): Promise<T> {
  const d = vars.DB;
  if (!d) throw new Refusal(503, CLOSED);
  try { return await fn(d); } catch (e) {
    if (!/no such table/i.test(String((e as Error)?.message))) throw e;
    await d.batch(SCHEMA.map(q => d.prepare(q)));
    return fn(d);
  }
}

export const adminKey = () => str(vars.BUILDS_ADMIN_KEY);
const salt = () => str(vars.BUILDS_SALT);
export const canRecord = () => salt().length >= 32;
// A write to this build is allowed: it is real, or this is a local preview that has asked for writes.
export const writable = (slug: string) => { const c = CATALOG.get(slug); return !!c && (!c.preview || vars.BUILDS_PREVIEW_WRITES === '1'); };
export const today = () => new Date().toISOString().slice(0, 10);

async function sha(text: string) { return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))); }
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// The visitor's address as Cloudflare saw it (a visitor cannot set this header; Cloudflare overwrites it). Only a local
// preview, which has no Cloudflare in front, may go without.
function address(req: Request) {
  const ip = req.headers.get('cf-connecting-ip');
  if (ip) return network(ip.trim());
  if (['localhost', '127.0.0.1', '[::1]'].includes(new URL(req.url).hostname)) return 'local';
  return null;
}
// The same for one connection on one day, and nothing that leads back to it. null: nothing can be recorded.
export async function dayVisitor(req: Request) {
  const at = address(req);
  if (!at || !canRecord()) return null;
  return b64((await sha(`${salt()}\u0000${today()}\u0000${at}`)).slice(0, 18));
}
export async function mustDayVisitor(req: Request) {
  const v = await dayVisitor(req);
  if (!v) throw new Refusal(503, CLOSED);
  return v;
}

// Equal keys, compared in the same time whatever they hold.
export async function sameKey(a: string, b: string) {
  const [x, y] = await Promise.all([sha(a), sha(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

// A write must come from the site's own pages. Browsers say so in Sec-Fetch-Site; older ones send Origin.
export function fromSite(req: Request) {
  const site = req.headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try { const host = new URL(origin).host; return host === new URL(req.url).host || host === req.headers.get('host'); } catch { return false; }
}

const COOKIE = 'bd_visitor';
export function visitorOf(req: Request) {
  const m = /(?:^|;\s*)bd_visitor=([0-9a-f-]{36})(?:;|$)/.exec(req.headers.get('cookie') ?? '');
  return m ? m[1] : null;
}
export function visitorCookie(id: string, req: Request) {
  return `${COOKIE}=${id}; Path=/api/builds; Max-Age=63072000; HttpOnly; SameSite=Lax${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`;
}

export function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(status === 204 ? null : JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers },
  });
}
// Any failure as a short answer the page can show; the detail goes to the log only.
export async function answer(fn: () => Promise<Response>) {
  try { return await fn(); } catch (e) {
    if (e instanceof Refusal) return json(e.status, { error: e.message });
    console.error('builds api', e);
    return json(500, { error: 'Something went wrong. Try again in a moment.' });
  }
}

// Reads a small JSON body, or refuses. A body that says it is too big is not read at all.
export async function body(req: Request, max: number): Promise<Record<string, unknown>> {
  if (!/^application\/json\b/i.test(req.headers.get('content-type') ?? '')) throw new Refusal(415, 'Send JSON.');
  if (Number(req.headers.get('content-length') ?? 0) > max) throw new Refusal(413, 'That is too long.');
  const text = await req.text();
  if (new TextEncoder().encode(text).length > max) throw new Refusal(413, 'That is too long.');
  try { const v = JSON.parse(text); if (v && typeof v === 'object' && !Array.isArray(v)) return v; } catch { /* fall through */ }
  throw new Refusal(400, 'That could not be read.');
}

// The checks every write shares: from the site, a build that takes writes, and somewhere to record it.
export async function writeFor(req: Request, max: number, what: string) {
  if (!fromSite(req)) throw new Refusal(403, `${what} from the build\u2019s page.`);
  const input = await body(req, max);
  const slug = typeof input.slug === 'string' && CATALOG.has(input.slug) ? input.slug : null;
  if (!slug) throw new Refusal(404, 'That build is not here.');
  if (!writable(slug)) throw new Refusal(403, 'This is a preview, so it takes no ratings or comments.');
  return { input, slug, here: await mustDayVisitor(req) };
}

// Old day hashes are of no use once their day is over, so they are blanked (and old download rows go: the totals keep them).
export const tidyUp = (d: D1Database) => [
  d.prepare('DELETE FROM build_downloads WHERE day < ?').bind(today()),
  d.prepare("UPDATE build_comments SET day_ip = '' WHERE day_ip != '' AND created_at < ?").bind(today()),
  d.prepare("UPDATE build_ratings SET day_ip = '' WHERE day_ip != '' AND updated_at < ?").bind(today()),
];

export type Stat = { downloads: number; ratings: number; average: number | null; comments: number; mine: number | null };
type Count = { slug: string; downloads: number; ratings: number; stars: number; comments: number };

// Every build's totals (one small row each) and this visitor's own ratings.
export async function stats(d: D1Database, visitor: string | null): Promise<Record<string, Stat>> {
  const marks = SLUGS.map(() => '?').join(', ');
  const [counts, mine] = await d.batch<Count & { stars: number }>([
    d.prepare(`SELECT slug, downloads, ratings, stars, comments FROM build_counts WHERE slug IN (${marks})`).bind(...SLUGS),
    d.prepare(`SELECT slug, stars FROM build_ratings WHERE slug IN (${marks}) AND visitor = ?`).bind(...SLUGS, visitor ?? ''),
  ]);
  const C = new Map(counts.results.map(r => [r.slug, r])), M = new Map(mine.results.map(r => [r.slug, r.stars]));
  return Object.fromEntries(SLUGS.map(slug => {
    const c = C.get(slug);
    return [slug, { downloads: c?.downloads ?? 0, ratings: c?.ratings ?? 0, average: c ? average(c.stars, c.ratings) : null, comments: c?.comments ?? 0, mine: M.get(slug) ?? null }];
  }));
}
export const counts = (d: D1Database) => d.prepare(`SELECT slug, downloads, ratings, stars, comments FROM build_counts WHERE slug IN (${SLUGS.map(() => '?').join(', ')})`).bind(...SLUGS).all<Count>();

export type Comment = { id: number; slug?: string; name: string; body: string; createdAt: string };
export const toComment = (r: { id: number; slug?: string; name: string; body: string; created_at: string }): Comment =>
  ({ id: r.id, ...(r.slug ? { slug: r.slug } : {}), name: r.name, body: r.body, createdAt: r.created_at });
