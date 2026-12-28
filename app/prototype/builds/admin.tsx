'use client';

/* Balram's admin view for the builds (/prototype/builds-admin): every build's downloads, ratings and comment count, and
   every comment with Delete (and, when one connection sent several today, Delete all from that sender). It asks for the key
   set on the host (BUILDS_ADMIN_KEY) and keeps it in this tab only. */
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';

type Row = { slug: string; name: string; preview: boolean; downloads: number; ratings: number; average: number | null; comments: number };
type Comment = { id: number; slug: string; name: string; body: string; createdAt: string; sender?: number; fromSender?: number };
type View = { builds: Row[]; comments: Comment[] };
type Got = { ok: true; data: View } | { ok: false; error: string; status: number };
const STORE = 'bd-admin-key';
const noop = () => () => {};
const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

// The view for a key, or why not.
async function request(k: string): Promise<Got> {
  try {
    const r = await fetch('/api/builds/admin', { headers: { authorization: `Bearer ${k}` }, cache: 'no-store' });
    const j = await r.json().catch(() => ({}));
    return r.ok ? { ok: true, data: j } : { ok: false, error: j.error ?? 'The admin view could not be loaded.', status: r.status };
  } catch { return { ok: false, error: 'The admin view could not be loaded.', status: 0 }; }
}

export function BuildsAdmin({ base }: { base: string }) {
  const live = useSyncExternalStore(noop, () => true, () => false);
  const [key, setKey] = useState('');
  const [typed, setTyped] = useState('');
  const [data, setData] = useState<View | null>(null);
  const [error, setError] = useState('');
  const [say, setSay] = useState('');
  const [busy, setBusy] = useState(false);
  // Where keyboard focus goes once a deleted comment (and its button) has left the page.
  const focusAt = useRef<number | null>(null);

  function apply(k: string, got: Got) {
    setBusy(false);
    if (got.ok) { sessionStorage.setItem(STORE, k); setKey(k); setData(got.data); setError(''); return; }
    setError(got.error);
    // The key no longer works (it was changed on the host): shut the view.
    if (got.status === 401) { sessionStorage.removeItem(STORE); setKey(''); setData(null); }
  }
  function open(k: string) { setBusy(true); setError(''); request(k).then(got => apply(k, got)); }
  // Once, on load: a key from earlier in this tab opens the view straight away.
  useEffect(() => {
    const k = sessionStorage.getItem(STORE);
    if (k) request(k).then(got => apply(k, got));
  }, []);
  useEffect(() => {
    if (focusAt.current === null) return;
    const btns = document.querySelectorAll<HTMLElement>('.bd-admin .bd-delete');
    (btns[Math.min(focusAt.current, btns.length - 1)] ?? document.getElementById('bd-admin-comments'))?.focus();
    focusAt.current = null;
  }, [data]);

  async function remove(c: Comment, all: boolean) {
    const what = all ? `all ${c.fromSender} comments sent today by this sender (${c.name})` : `the comment from ${c.name}`;
    if (!confirm(`Delete ${what}? This cannot be undone.`)) return;
    setSay('');
    const r = await fetch(`/api/builds/admin?id=${c.id}${all ? '&sender=1' : ''}`, { method: 'DELETE', headers: { authorization: `Bearer ${key}` } }).catch(() => null);
    if (r?.status === 401) { apply(key, { ok: false, error: 'That key is not right.', status: 401 }); return; }
    if (!r || !(r.ok || r.status === 404)) { setSay('Nothing was deleted. Try again.'); return; }
    const gone = (r.ok ? (await r.json().catch(() => ({}))).deleted : 0) as number;
    focusAt.current = Math.max(0, (data?.comments.findIndex(x => x.id === c.id) ?? 0));
    const fresh = await request(key);
    if (fresh.ok) setData(fresh.data);
    else setData(d => d && { ...d, comments: d.comments.filter(x => x.id !== c.id) });
    setSay(all ? `Deleted ${plural(gone, 'comment')} from that sender.` : `Deleted the comment from ${c.name}.`);
  }
  function lock() { sessionStorage.removeItem(STORE); setKey(''); setTyped(''); setData(null); setSay(''); setError(''); }
  const unlock = (e: FormEvent) => { e.preventDefault(); if (!busy && typed.trim()) open(typed.trim()); };
  const names = new Map(data?.builds.map(b => [b.slug, b.name]));

  if (!live) return null;
  if (!data) return <form className="bd-form bd-admin-key" onSubmit={unlock}>
    <label className="bd-field"><span>Admin key</span><input type="password" value={typed} onChange={e => setTyped(e.target.value)} autoComplete="current-password" required /></label>
    <div className="bd-form-foot"><button type="submit" className="bd-button bd-button-main" aria-disabled={busy || undefined}>{busy ? 'Opening' : 'Open'}</button></div>
    <p className="bd-say is-bad" role="alert">{error}</p>
  </form>;

  return <div className="bd-admin">
    <div className="bd-admin-bar">
      <button type="button" className="bd-button" onClick={() => { if (!busy) open(key); }} aria-disabled={busy || undefined}>Refresh</button>
      <button type="button" className="bd-button" onClick={lock}>Lock</button>
    </div>
    <p className="bd-say is-bad" role="alert">{error}</p>
    <section className="bd-section" aria-labelledby="bd-admin-numbers">
      <h2 id="bd-admin-numbers">Numbers</h2>
      <div className="bd-table-wrap"><table className="bd-filetable bd-admin-table">
        <thead><tr><th scope="col">Build</th><th scope="col">Downloads</th><th scope="col">Ratings</th><th scope="col">Average</th><th scope="col">Comments</th></tr></thead>
        <tbody>{data.builds.map(b => <tr key={b.slug}>
          <td><a href={`${base}/${b.slug}`}>{b.name}</a>{b.preview && <span className="bd-quiet"> (preview)</span>}</td>
          <td>{b.downloads.toLocaleString('en')}</td><td>{b.ratings.toLocaleString('en')}</td><td>{b.average === null ? 'None' : b.average.toFixed(1)}</td><td>{b.comments.toLocaleString('en')}</td>
        </tr>)}</tbody>
      </table></div>
    </section>
    <section className="bd-section" aria-labelledby="bd-admin-comments">
      <h2 id="bd-admin-comments" tabIndex={-1}>Comments <span className="bd-comments-n">{data.comments.length}</span></h2>
      <p className="bd-say" role="status">{say}</p>
      {data.comments.length ? <ol className="bd-comment-list">{data.comments.map(c => <li key={c.id} className="bd-comment">
        <p className="bd-comment-head"><b>{c.name}</b> on <a href={`${base}/${c.slug}#bd-comments`}>{names.get(c.slug) ?? c.slug}</a> <time dateTime={c.createdAt}>{when(c.createdAt)}</time>
          {c.sender && <span className="bd-sender"> Sender {c.sender}, {plural(c.fromSender!, 'comment')} today</span>}</p>
        <p className="bd-comment-body">{c.body}</p>
        <div className="bd-admin-actions">
          <button type="button" className="bd-button bd-delete" onClick={() => remove(c, false)}>Delete<span className="bd-sr"> the comment from {c.name}</span></button>
          {c.sender && <button type="button" className="bd-button bd-delete" onClick={() => remove(c, true)}>Delete all {c.fromSender} from this sender</button>}
        </div>
      </li>)}</ol> : <p className="bd-quiet">No comments yet.</p>}
    </section>
  </div>;
}
