/* The rules for downloads, ratings and comments on the builds pages, kept apart from the database so the page and the tests
   can use them too (tests/builds-feedback-checks.mjs). Comments go live at once and Balram deletes what should not stay
   (Balram, Dec 28: "Let comments go live, I'll delete"), so these keep out what is easy to keep out: bots, floods, link spam,
   hidden text and anyone posting as Balram. Comments are shown as plain text, so nothing in one can run or link anywhere.
   "A day" is a UTC day (it turns over at 05:30 in India); the per-address limits start again then. */

export const LIMITS = {
  name: 40, // characters
  body: 1000,
  links: 2, // web addresses in one comment
  burst: 3, // comments from one address in burstMinutes
  burstMinutes: 10,
  perDay: 20, // comments from one address in a day
  siteComments: 100, // new comments on the whole site in a day
  ratingsPerDay: 5, // new ratings from one address in a day (one per build)
  siteRatings: 300, // new ratings on the whole site in a day
  minRatings: 3, // the average shows once a build has this many
  request: 8_000, // bytes in one request
  page: 50, // comments per page
};

// Control and format characters, zero-width and direction marks, Hangul fillers and the tag block: they hide or reorder text.
const HIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B-\u200F\u2028-\u202E\u2060-\u206F\u3164\uFE00-\uFE0E\uFEFF\uFFA0\uFFF0-\uFFFB\u{E0000}-\u{E007F}]/gu;
// More than two marks stacked on one letter (the "glitch text" that spills over the lines around it) are cut to two.
const STACK = /(\p{M}{2})\p{M}+/gu;
const length = (s: string) => [...s].length;
// Names only Balram uses, so nobody can comment as him.
const RESERVED = /^(balram( r\.?)?|bairam|raam|admin|owner)$/i;

export type Clean = { ok: true; value: string } | { ok: false; error: string };
// Marks are counted with every letter taken apart (NFD), so a precomposed letter cannot carry two more on top.
const tidy = (s: string) => s.normalize('NFD').replace(HIDDEN, '').replace(STACK, '$1').normalize('NFC');

export function cleanName(v: unknown): Clean {
  const s = typeof v === 'string' ? tidy(v).replace(/\s+/g, ' ').trim() : '';
  if (!s) return { ok: false, error: 'Add your name.' };
  if (length(s) > LIMITS.name) return { ok: false, error: `Keep your name to ${LIMITS.name} characters.` };
  if (RESERVED.test(s)) return { ok: false, error: 'That name is taken. Use another.' };
  return { ok: true, value: s };
}

export function cleanBody(v: unknown): Clean {
  const s = typeof v === 'string'
    ? tidy(v.replace(/\r\n?/g, '\n').replace(/\t/g, ' ')).split('\n').map(l => l.trimEnd()).join('\n').replace(/\n{3,}/g, '\n\n').trim()
    : '';
  if (length(s) < 2) return { ok: false, error: 'Write a comment.' };
  if (length(s) > LIMITS.body) return { ok: false, error: `Keep it to ${LIMITS.body.toLocaleString('en')} characters.` };
  if ((s.match(/https?:\/\/|www\./gi) ?? []).length > LIMITS.links) return { ok: false, error: `A comment can hold at most ${LIMITS.links} links.` };
  return { ok: true, value: s };
}

// The first n characters, counted the way the limits count them (an emoji is one).
export const clip = (s: string, n: number) => (length(s) > n ? [...s].slice(0, n).join('') : s);

export const cleanStars = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5 ? v : null);

// Crawlers, link previews and scripts do not count as downloads. A browser always sends a user agent.
export const isBot = (ua: string | null) =>
  !ua || /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|curl|wget|python|httpclient|http-client|go-http|java\/|okhttp|axios|node-fetch|undici/i.test(ua);

// The average, to one decimal place, only once there are enough ratings for it to mean something.
export const average = (sum: number, n: number) => (n >= LIMITS.minRatings ? Math.round((sum / n) * 10) / 10 : null);

// The part of an address that stands for one connection: all of an IPv4 address, the first half (the /64) of an IPv6 one,
// since one home is usually given a whole /64.
export function network(ip: string) {
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.toLowerCase().split('::');
  const a = head ? head.split(':') : [], b = tail ? tail.split(':') : [];
  const full = ip.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return full.slice(0, 4).map(g => g.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}
