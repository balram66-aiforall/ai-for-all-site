// What must never be published with a build: internal names and hosts, secrets, and paths from the machine it was made on.
// Used by scripts/build-builds.mjs (it refuses to write the data) and by tests/builds-checks.mjs (it fails on the served pages).
// Names: the first 16 hex of sha256 of each lower-case word on a private list, so the list itself is not published here
// (the AWS Quick guide's list plus a few more). Hosts: any host naming amazon must be AWS docs or the press site.
import { createHash } from 'node:crypto';

const NAMES = new Set(['1f403168ca8b3f38', '388f91ea04d6eaeb', '2a0abe451aede7f7', '20253cd8db8e4994', '87cb60d3f9cbfa1e',
  '283ab224f694f1c1', '7e5d4325a44714fc', '5f841bfb2b45656b', '19f4c684a3ff4f2d', '69c36670d68c8b38', '8758607d0bcaa8a6',
  '26205d66c217a123', 'af4dd7a2be93e649', '9084b5b85013951e', '034bca3116c2da58']);
const AMAZON_OK = new Set(['aws.amazon.com', 'docs.aws.amazon.com', 'aboutamazon.com', 'www.aboutamazon.com']);
const CHECKS = [
  ['an AWS access key', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['a GitHub token', /\bgh[pousr]_[A-Za-z0-9]{30,}\b/],
  ['a Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ['an API key', /\bsk-(proj-|ant-)?[A-Za-z0-9_-]{20,}\b/],
  ['a home folder path', /(\/Users\/[A-Za-z0-9._-]+|\/home\/[A-Za-z0-9._-]+|[A-Z]:\\Users\\[^\\\s]+)/],
  ['an em or en dash', /[\u2014\u2013]/],
];
const h16 = w => createHash('sha256').update(w).digest('hex').slice(0, 16);

// One line per problem found in a text; [] when it is clean.
export function leaksIn(text) {
  const found = new Set();
  for (const w of text.toLowerCase().match(/[a-z0-9]+/g) || []) if (NAMES.has(h16(w))) found.add(`internal name (${h16(w)})`);
  for (const host of text.toLowerCase().match(/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/g) || []) {
    if (/(^|\.)amazon\.[a-z.]+$|\.amazon\.dev$|(^|\.)corp\./.test(host) && !AMAZON_OK.has(host)) found.add(`host ${host}`);
  }
  for (const [what, re] of CHECKS) if (re.test(text)) found.add(what);
  return [...found];
}
