'use client';

/* Downloads, ratings and comments on the builds pages (the API is app/api/builds/). They need JavaScript and the site's
   database, so none of them render in the server HTML: without them the pages read exactly as before, and the download
   still works. Every build's numbers come from one request, shared by everything on the page. */
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { LIMITS, cleanBody, cleanName, clip } from '../../api/builds/rules';

export type Stat = { downloads: number; ratings: number; average: number | null; comments: number; mine: number | null };
type Comment = { id: number; name: string; body: string; createdAt: string };

const API = '/api/builds';
let stats: Record<string, Stat> | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(f => f());
function load(again = false) {
  if (loading && !again) return;
  loading = fetch(`${API}/stats`, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).then(j => { if (j?.builds) { stats = j.builds; emit(); } }).catch(() => {});
}
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
function useStat(slug: string) {
  useEffect(() => load(), []);
  return useSyncExternalStore(subscribe, () => stats?.[slug] ?? null, () => null);
}
const put = (slug: string, s: Partial<Stat>) => { if (stats?.[slug]) { stats = { ...stats, [slug]: { ...stats[slug], ...s } }; emit(); } };
const noop = () => () => {};
const useLive = () => useSyncExternalStore(noop, () => true, () => false);

const plural = (n: number, one: string) => `${n.toLocaleString('en')} ${one}${n === 1 ? '' : 's'}`;
export const ratingLabel = (s: Stat) => (s.average !== null ? `${s.average.toFixed(1)} out of 5 from ${plural(s.ratings, 'rating')}` : s.ratings ? `${plural(s.ratings, 'rating')} so far` : 'No ratings yet');
function Star({ on }: { on: boolean }) { return <svg viewBox="0 0 24 24" aria-hidden="true" className={on ? 'is-on' : ''}><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" /></svg>; }

// On a card: how often it was downloaded and, once there are enough ratings, the average.
export function CardStats({ slug }: { slug: string }) {
  const s = useStat(slug);
  if (!s) return null;
  return <p className="bd-meta bd-meta-stats">
    <span>{plural(s.downloads, 'download')}</span>
    {s.average !== null && <span className="bd-avg"><Star on /><span aria-hidden="true">{s.average.toFixed(1)}</span><span className="bd-sr">Rated {s.average.toFixed(1)} out of 5 from {plural(s.ratings, 'rating')}</span></span>}
  </p>;
}

// The Download .zip link: a plain link the server counts (it works without JavaScript too). Once clicked, the numbers refresh.
export function DownloadLink({ slug, zip, size, children }: { slug: string; zip: string; size: string; children: ReactNode }) {
  return <a className="bd-button bd-button-main" href={`${API}/download?slug=${encodeURIComponent(slug)}`} download={zip} onClick={() => setTimeout(() => load(true), 1200)}>
    {children}<span className="bd-sr">, {zip}, {size} of files</span>
  </a>;
}

// In About: the download count and the rating, then the visitor's own stars.
export function Reception({ slug, name }: { slug: string; name: string }) {
  const s = useStat(slug);
  const [mine, setMine] = useState<number | null>(null);
  const [say, setSay] = useState<{ text: string; bad?: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown = mine ?? s?.mine ?? 0;
  if (!s) return null;
  // Arrow keys move through the stars one at a time, so wait for a pause before saving.
  function pick(n: number) {
    setMine(n); setSay(null); clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch(`${API}/rate`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug, stars: n }) });
        const j = await r.json().catch(() => ({}));
        // Not saved: show the rating the server has again, not the one that failed.
        if (!r.ok) { setMine(null); setSay({ text: j.error ?? 'Your rating was not saved. Try again.', bad: true }); return; }
        put(slug, j.build); setMine(null);
        setSay({ text: `Saved: ${n} out of 5.` });
      } catch { setMine(null); setSay({ text: 'Your rating was not saved. Try again.', bad: true }); }
    }, 600);
  }
  return <div className="bd-reception">
    <dl className="bd-facts">
      <div><dt>Downloads</dt><dd>{s.downloads.toLocaleString('en')}</dd></div>
      <div><dt>Rating</dt><dd>{ratingLabel(s)}</dd></div>
    </dl>
    <fieldset className="bd-rate">
      <legend>{shown ? 'Your rating' : 'Rate it'}<span className="bd-sr"> for {name}</span></legend>
      <div className="bd-stars">{[1, 2, 3, 4, 5].map(n => <label key={n} className={n <= shown ? 'is-on' : ''}>
        <input type="radio" name={`bd-rate-${slug}`} value={n} checked={shown === n} onChange={() => pick(n)} />
        <Star on={n <= shown} /><span className="bd-sr">{n} star{n === 1 ? '' : 's'}</span>
      </label>)}</div>
    </fieldset>
    <p className={`bd-say${say?.bad ? ' is-bad' : ''}`} role="status">{say?.text ?? ''}</p>
  </div>;
}

const dateOf = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// Comments: the form, then the comments, newest first, as plain text, LIMITS.page at a time.
type Field = 'name' | 'body';
export function Comments({ slug }: { slug: string }) {
  const live = useLive();
  const stat = useStat(slug);
  const [list, setList] = useState<Comment[] | null>(null);
  const [more, setMore] = useState(false);
  const [failed, setFailed] = useState(false);
  // Only read once the page is live (this renders nothing before that), so there is always a localStorage.
  const [name, setName] = useState(() => (typeof localStorage === 'undefined' ? '' : localStorage.getItem('bd-name') ?? ''));
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<{ text: string; field?: Field } | null>(null);
  const [done, setDone] = useState('');
  const trap = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const page = (before?: number) => fetch(`${API}/comments?slug=${encodeURIComponent(slug)}${before ? `&before=${before}` : ''}`, { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : Promise.reject())) as Promise<{ comments: Comment[]; more: boolean }>;
  useEffect(() => {
    page().then(j => { setList(j.comments); setMore(j.more); }).catch(() => setFailed(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);
  if (!live) return null;
  function refuse(msg: string, field?: Field) { setError({ text: msg, field }); if (field) (field === 'name' ? nameRef : bodyRef).current?.focus(); }
  async function send(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setError(null); setDone('');
    // The same checks the server makes, so the reason shows at once, on the field it is about.
    const n = cleanName(name), b = cleanBody(text);
    if (!n.ok) return refuse(n.error, 'name');
    if (!b.ok) return refuse(b.error, 'body');
    setSending(true);
    try {
      const r = await fetch(`${API}/comments`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug, name, body: text, hp: trap.current?.value ?? '' }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return refuse(j.error ?? 'Your comment was not posted. Try again.');
      localStorage.setItem('bd-name', n.value);
      setList(l => [j.comment, ...(l ?? [])]); setText(''); setDone('Your comment is posted.');
      if (stats?.[slug]) put(slug, { comments: stats[slug].comments + 1 });
    } catch { refuse('Your comment was not posted. Try again.'); } finally { setSending(false); }
  }
  async function older() {
    const last = list?.at(-1);
    if (!last) return;
    try { const j = await page(last.id); setList(l => [...(l ?? []), ...j.comments]); setMore(j.more); } catch { setMore(false); setFailed(true); }
  }
  const count = stat?.comments ?? list?.length ?? 0;
  const bad = (f: Field) => (error?.field === f ? { 'aria-invalid': true, 'aria-describedby': 'bd-comment-error' } : {});
  return <section className="bd-section bd-comments" aria-labelledby="bd-comments">
    <h2 id="bd-comments">Comments{(stat || list) && <span className="bd-comments-n"> {count.toLocaleString('en')}</span>}</h2>
    <form className="bd-form" onSubmit={send} noValidate>
      <label className="bd-field"><span>Name</span><input ref={nameRef} value={name} onChange={e => setName(clip(e.target.value, LIMITS.name))} autoComplete="name" required {...bad('name')} /></label>
      <label className="bd-field"><span>Comment</span><textarea ref={bodyRef} value={text} onChange={e => setText(clip(e.target.value, LIMITS.body))} rows={4} required {...bad('body')} /></label>
      <label className="bd-trap" aria-hidden="true">Leave this empty<input ref={trap} name="bd_hp" tabIndex={-1} autoComplete="new-password" defaultValue="" /></label>
      <div className="bd-form-foot">
        <button type="submit" className="bd-button bd-button-main" aria-disabled={sending || undefined}>{sending ? 'Posting' : 'Post comment'}</button>
        <span className="bd-form-n" aria-hidden="true">{[...text].length} / {LIMITS.body.toLocaleString('en')}</span>
      </div>
      {/* Both are always there, so screen readers hear each as it changes. */}
      <p className="bd-say is-bad" role="alert" id="bd-comment-error">{error?.text ?? ''}</p>
      <p className="bd-say" role="status">{done}</p>
    </form>
    {failed && !list ? <p className="bd-quiet">Comments could not be loaded.</p>
      : list && (list.length ? <>
        <ol className="bd-comment-list">{list.map(c => <li key={c.id || c.createdAt} className="bd-comment">
          <p className="bd-comment-head"><b>{c.name}</b> <time dateTime={c.createdAt}>{dateOf(c.createdAt)}</time></p>
          <p className="bd-comment-body">{c.body}</p>
        </li>)}</ol>
        {more && <button type="button" className="bd-button bd-more" onClick={older}>Show older comments</button>}
      </> : <p className="bd-quiet">No comments yet.</p>)}
  </section>;
}
