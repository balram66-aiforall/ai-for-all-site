// Builds the data for the builds pages (skills, agents and scripts Balram shares) from their folders.
// Usage: node scripts/build-builds.mjs [--check] [--fixtures]
//   content/builds/<slug>/           a real build: build.json (its card and page details) + README.md + its files
//   tests/fixtures/builds/<slug>/    made-up builds the tests run on. Only --fixtures puts them in the data (for a test build
//                                    of the site); without it they are taken out again, so the committed data never holds one.
// Writes app/prototype/builds/data/{builds,examples}.json and one .zip per build (public/builds-files/ for real builds,
// public/prototype/builds-files/ for the made-up ones, which git ignores), plus data/catalog.json: each build's slug and zip, all the downloads,
// ratings and comments API needs (it accepts no other slug, and holds no build's content). Never hand-edit them. --check only says whether they are current.
// It refuses to write anything if a build breaks a rule below, including the leak guard (scripts/builds-guard.mjs).
import { readFile, readdir, writeFile, mkdir, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { Marked } from 'marked';
import sanitize from 'sanitize-html';
import { leaksIn } from './builds-guard.mjs';
import { zipFiles } from '../app/prototype/builds/zip.ts';

const ROOT = new URL('../', import.meta.url);
export const KINDS = ['skill', 'agent', 'script'];
export const LICENSES = ['MIT', 'Apache-2.0', 'CC-BY-4.0'];
export const SETS = {
  builds: { data: 'builds.json', zips: 'builds-files' },
  fixtures: { data: 'examples.json', zips: 'prototype/builds-files', source: new URL('tests/fixtures/builds/', ROOT) },
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LANGS = { md: 'Markdown', py: 'Python', sh: 'Shell', zsh: 'Shell', js: 'JavaScript', mjs: 'JavaScript', ts: 'TypeScript',
  json: 'JSON', yaml: 'YAML', yml: 'YAML', toml: 'TOML', txt: 'Text', html: 'HTML', css: 'CSS', csv: 'CSV' };
const CODE_LANGS = new Set(['Python', 'Shell', 'JavaScript', 'TypeScript', 'HTML', 'CSS']);
const MAX_FILE = 200_000, MAX_TOTAL = 1_000_000;
// Same order on every machine, whatever its locale.
const collate = new Intl.Collator('en', { sensitivity: 'variant', numeric: true }).compare;
const utf8 = new TextDecoder('utf-8', { fatal: true });

const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);
export const dateLabel = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
// Anchor for a file on its build's page: #file-templates-report-md
export const fileId = path => 'file-' + path.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const dupes = list => list.filter((x, i) => list.indexOf(x) !== i);

/* Markdown to safe HTML. shift moves headings down (the README sits under an h2, each tool's steps under an h3), and every
   heading gets an id starting with prefix. Raw HTML may not set its own ids, classes (except a code block's language) or
   pictures; a link must be https or mailto. issues gets a line for anything the author wrote that will not show. */
export function markdown(md, prefix, shift, issues = []) {
  const used = new Set();
  const marked = new Marked({ gfm: true, renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const slug = text.replace(/<[^>]+>/g, '').toLowerCase().replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
      let id = `${prefix}-${slug}`;
      for (let n = 1; used.has(id); n++) id = `${prefix}-${slug}-${n}`;
      used.add(id);
      const level = Math.min(depth + shift, 6);
      return `<h${level} data-id="${id}">${text}</h${level}>\n`;
    },
  } });
  const raw = marked.parse(md);
  if (/<img\b/i.test(raw)) issues.push('pictures are not shown; link to them instead');
  for (const [, href] of raw.matchAll(/<a\s[^>]*href="([^"]*)"/gi)) if (!/^(https:|mailto:|#)/i.test(href)) issues.push(`link "${href}" must be https`);
  const heading = (tag, a) => ({ tagName: tag, attribs: a['data-id'] ? { id: a['data-id'] } : {} });
  return sanitize(raw, {
    allowedTags: ['h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'code', 'pre', 'blockquote', 'table', 'thead',
      'tbody', 'tr', 'th', 'td', 'hr', 'br'],
    allowedAttributes: { a: ['href'], h2: ['id'], h3: ['id'], h4: ['id'], h5: ['id'], h6: ['id'], code: ['class'], th: ['align'], td: ['align'] },
    allowedClasses: { code: ['language-*'] },
    allowedSchemes: ['https', 'mailto'],
    // Only the ids the renderer made (data-id) survive: a README cannot reuse one of the page's own.
    transformTags: Object.fromEntries(['h2', 'h3', 'h4', 'h5', 'h6'].map(t => [t, (tag, a) => heading(tag, a)])),
  // Tables sit in a scroll box (added after the clean-up, which allows no div), so a wide one never widens the page.
  }).replaceAll('<table>', '<div class="bd-table-wrap"><table>').replaceAll('</table>', '</table></div>');
}

// Every file in a build's folder. Links are never followed (one could point anywhere on the machine).
async function walk(dir, bad, at = '') {
  const out = [];
  for (const e of (await readdir(dir, { withFileTypes: true })).sort((a, b) => collate(a.name, b.name))) {
    const path = `${at}${e.name}`;
    if (e.name === '.DS_Store' || e.name === '.git') continue;
    if (/^\.env/.test(e.name)) { bad(`${path}: environment files are never shared`); continue; }
    if (e.isSymbolicLink()) { bad(`${path}: links are not shared; copy the file in instead`); continue; }
    if (e.isDirectory()) out.push(...await walk(new URL(`${e.name}/`, dir), bad, `${path}/`));
    else if (e.isFile()) out.push(path);
    else bad(`${path}: not a plain file`);
  }
  return out;
}
// Files inside folders first, then top-level files, each in order: the way a repository lists them.
const order = (a, b) => { const da = a.includes('/'), db = b.includes('/'); return da !== db ? (da ? -1 : 1) : collate(a, b); };

async function readBuild(base, slug, problems) {
  const dir = new URL(`${slug}/`, base);
  const bad = msg => problems.push(`${slug}: ${msg}`);
  let meta;
  try { meta = JSON.parse(await readFile(new URL('build.json', dir), 'utf8')); } catch (e) { bad(`build.json: ${e.message}`); return null; }
  if (!isObject(meta)) { bad('build.json must hold an object'); return null; }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) bad('the folder name must be lower-case words joined by hyphens');
  const { name, kind, summary, tools, version, license, published, updated, repo } = meta;
  const install = meta.install ?? [], changelog = meta.changelog;
  if (typeof name !== 'string' || !name.trim() || name.length > 60) bad('name: 1 to 60 characters');
  if (!KINDS.includes(kind)) bad(`kind: one of ${KINDS.join(', ')}`);
  if (typeof summary !== 'string' || summary.length < 20 || summary.length > 160) bad('summary: 20 to 160 characters');
  if (!Array.isArray(tools) || !tools.length || tools.some(t => typeof t !== 'string' || !t.trim())) bad('tools: at least one');
  else if (dupes(tools).length) bad(`tools: ${dupes(tools)[0]} is listed twice`);
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) bad('version: like 1.0.0');
  if (!LICENSES.includes(license)) bad(`license: one of ${LICENSES.join(', ')}`);
  for (const [k, v] of [['published', published], ['updated', updated]]) if (!isDate(v)) bad(`${k}: a real date, YYYY-MM-DD`);
  if (isDate(published) && isDate(updated) && updated < published) bad('updated is before published');
  if (repo !== undefined && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(\/tree\/[\w./-]+)?$/.test(repo)) bad('repo: a https://github.com/<owner>/<repo> link');
  const okChangelog = Array.isArray(changelog) && changelog.length && changelog.every(c => isObject(c) && typeof c.version === 'string' && /^\d+\.\d+\.\d+$/.test(c.version) && isDate(c.date) && typeof c.note === 'string' && c.note.trim());
  if (!okChangelog) bad('changelog: at least the current version; each entry a version, a real date and a note');
  else {
    if (changelog[0].version !== version) bad('changelog: the first entry must be the current version');
    if (changelog[0].date !== updated) bad('changelog: the first entry must be dated the updated date');
    if (changelog.at(-1).date !== published) bad('changelog: the last entry must be dated the published date');
    if (changelog.some((c, i) => i && c.date > changelog[i - 1].date)) bad('changelog: newest first');
    if (dupes(changelog.map(c => c.version)).length) bad('changelog: a version is listed twice');
  }
  const okInstall = Array.isArray(install) && install.every(s => isObject(s) && typeof s.tool === 'string' && s.tool.trim() && typeof s.steps === 'string' && s.steps.trim());
  if (!okInstall) bad('install: each entry needs a tool and its steps, both text');
  else if (dupes(install.map(s => s.tool)).length) bad('install: a tool is listed twice');

  const files = [];
  let total = 0;
  for (const path of (await walk(dir, bad)).filter(p => p !== 'build.json').sort(order)) {
    const buf = await readFile(new URL(path, dir));
    let text;
    try { text = utf8.decode(buf); } catch { bad(`${path}: only UTF-8 text files can be shared`); continue; }
    if (buf.includes(0)) { bad(`${path}: only text files can be shared`); continue; }
    text = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    if (!text.trim()) { bad(`${path}: the file is empty`); continue; }
    const bytes = Buffer.byteLength(text);
    if (bytes > MAX_FILE) bad(`${path}: over ${MAX_FILE / 1000} KB`);
    total += bytes;
    const ext = path.split('.').pop().toLowerCase();
    files.push({ path, id: fileId(path), lang: LANGS[ext] ?? 'Text', bytes, lines: text.split('\n').length - (text.endsWith('\n') ? 1 : 0), text });
  }
  if (total > MAX_TOTAL) bad(`over ${MAX_TOTAL / 1e6} MB in all`);
  const readme = files.find(f => f.path === 'README.md');
  if (!readme) bad('README.md is missing');
  if (dupes(files.map(f => f.id)).length) bad('two files have the same anchor');

  const everything = [JSON.stringify(meta), ...files.map(f => `${f.path}\n${f.text}`)].join('\n');
  for (const l of leaksIn(everything)) bad(`leak guard: ${l}`);
  if (problems.some(p => p.startsWith(`${slug}: `))) return null;

  const issues = [];
  // The page's h1 is already the name, so a README that opens with it as its own h1 starts after that line.
  const lead = new RegExp(`^# ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[ \\t]*(\\n|$)`, 'i');
  const readmeHtml = markdown(readme.text.replace(lead, ''), 'readme', 1, issues);
  const installHtml = install.map((s, i) => ({ tool: s.tool, html: markdown(s.steps, `install-${i + 1}`, 3, issues) }));
  for (const i of new Set(issues)) bad(i);
  if (issues.length) return null;
  const languages = [...new Set(files.map(f => f.lang).filter(l => CODE_LANGS.has(l)))];
  return {
    slug, name, kind, summary, tools, version, license, languages,
    published, publishedLabel: dateLabel(published), updated, updatedLabel: dateLabel(updated),
    ...(repo ? { repo } : {}),
    zip: `${slug}-${version}.zip`,
    readmeHtml, install: installHtml,
    changelog: changelog.map(c => ({ version: c.version, date: c.date, dateLabel: dateLabel(c.date), note: c.note })),
    files, bytes: total,
  };
}

// folder: a name under content/, or a file: URL of any folder of builds (the tests use one with planted mistakes).
export async function readAll(folder) {
  const base = folder instanceof URL ? folder : new URL(`content/${folder}/`, ROOT);
  const problems = [];
  let slugs = [];
  try { slugs = (await readdir(base, { withFileTypes: true })).filter(e => e.isDirectory() && !e.name.startsWith('.')).map(e => e.name).sort(collate); }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
  const items = [];
  for (const slug of slugs) {
    try { const b = await readBuild(base, slug, problems); if (b) items.push(b); }
    catch (e) { problems.push(`${slug}: could not be read (${e.message})`); }
  }
  // Newest first, then by name, so the list reads the same on every build.
  items.sort((a, b) => b.updated.localeCompare(a.updated) || collate(a.name, b.name));
  return { items, problems };
}
// The zip for a build: every file inside one folder named after it, dated its updated day, so it is the same on every run.
export const zipOf = b => zipFiles(b.files.map(f => ({ path: `${b.slug}/${f.path}`, text: f.text })), b.updated);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const check = process.argv.includes('--check'), withFixtures = process.argv.includes('--fixtures');
  let stale = false, failed = false;
  const catalog = [];
  const note = msg => { stale = true; console.log(msg); };
  for (const [folder, set] of Object.entries(SETS)) {
    const { items, problems } = folder === 'fixtures' && !withFixtures ? { items: [], problems: [] } : await readAll(set.source ?? folder);
    if (problems.length) { failed = true; console.log(`${folder}: BLOCKED`); for (const p of problems) console.log(' -', p); continue; }
    const dataFile = new URL(`app/prototype/builds/data/${set.data}`, ROOT), zipDir = new URL(`public/${set.zips}/`, ROOT);
    const json = JSON.stringify(items, null, 1) + '\n';
    for (const b of items) catalog.push({ slug: b.slug, name: b.name, zip: `/${set.zips}/${b.zip}`, preview: folder !== 'builds' });
    const zips = new Map(items.map(b => [b.zip, Buffer.from(zipOf(b))]));
    const have = new Set(await readdir(zipDir).catch(() => []));
    if (check) {
      if (await readFile(dataFile, 'utf8').catch(() => '') !== json) note(`app/prototype/builds/data/${set.data} is out of date`);
      for (const [n, z] of zips) if (!(await readFile(new URL(n, zipDir)).catch(() => Buffer.alloc(0))).equals(z)) note(`public/${set.zips}/${n} is out of date`);
      for (const n of have) if (!zips.has(n)) note(`public/${set.zips}/${n} is left over`);
    } else {
      await mkdir(new URL('app/prototype/builds/data/', ROOT), { recursive: true });
      await writeFile(dataFile, json);
      if (zips.size) await mkdir(zipDir, { recursive: true });
      for (const [n, z] of zips) await writeFile(new URL(n, zipDir), z);
      for (const n of have) if (!zips.has(n)) await rm(new URL(n, zipDir));
      console.log(`${folder}: ${items.length} build${items.length === 1 ? '' : 's'}, ${items.reduce((n, b) => n + b.files.length, 0)} files`);
    }
  }
  // The API tells builds apart by name alone, so a made-up build may never share one with a real build.
  const seen = new Map();
  for (const c of catalog) { if (seen.has(c.slug) && seen.get(c.slug) !== c.preview) { failed = true; console.log(`${c.slug}: BLOCKED\n - a real build and a made-up one share this name; rename the made-up one`); } seen.set(c.slug, c.preview); }
  if (!failed) {
    const catFile = new URL('app/prototype/builds/data/catalog.json', ROOT), cat = JSON.stringify(catalog, null, 1) + '\n';
    if (check) { if (await readFile(catFile, 'utf8').catch(() => '') !== cat) note('app/prototype/builds/data/catalog.json is out of date'); }
    else await writeFile(catFile, cat);
  }
  if (check && !stale && !failed) console.log('builds data is up to date');
  process.exitCode = failed || stale ? 1 : 0;
}
