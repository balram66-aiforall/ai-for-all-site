'use client';

/* The list of builds: a bar (search, a chip per kind, the count) over repository-style cards. Search and kind live in the URL
   (?q=...&kind=...), so a filtered view can be shared and Back works. The server HTML shows every card; the bar only appears
   once the page is live, since it does nothing without JavaScript. */
import { useSyncExternalStore, type ReactNode } from 'react';
import { KINDS, kindName, type BuildCard, type BuildKind } from './builds';
import { CardStats } from './feedback';

const EVENT = 'bd-url';
const subscribe = (fn: () => void) => { addEventListener('popstate', fn); addEventListener(EVENT, fn); return () => { removeEventListener('popstate', fn); removeEventListener(EVENT, fn); }; };
const noop = () => () => {};
function setParams(next: { q?: string; kind?: string }) {
  const url = new URL(location.href);
  for (const [k, v] of Object.entries(next)) { if (v) url.searchParams.set(k, v); else url.searchParams.delete(k); }
  history.replaceState(history.state, '', url);
  dispatchEvent(new Event(EVENT));
}
export const matches = (b: BuildCard, terms: string[]) => terms.every(t => `${b.name} ${b.summary} ${b.tools.join(' ')} ${kindName(b.kind)}`.toLowerCase().includes(t));

export function Shelf({ builds, base }: { builds: BuildCard[]; base: string }) {
  const live = useSyncExternalStore(noop, () => true, () => false);
  const search = useSyncExternalStore(subscribe, () => location.search, () => '');
  const params = new URLSearchParams(search);
  const q = params.get('q') ?? '';
  const asked = params.get('kind') ?? '';
  const kind = KINDS.some(k => k.id === asked) ? asked as BuildKind : '';
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = builds.filter(b => (!kind || b.kind === kind) && matches(b, terms));
  const many = (k: BuildKind) => KINDS.find(x => x.id === k)!.many;

  const chip = (id: string, label: ReactNode, n: number) => <button type="button" key={id || 'all'} className="bd-chip" aria-pressed={kind === id} onClick={() => setParams({ kind: id })}>
    {label}<span className="bd-chip-n" aria-hidden="true">{n}</span><span className="bd-sr">, {n}</span>
  </button>;

  return <section className="bd-shelf" aria-label="Builds">
    {live && <div className="bd-tools">
      <div className="bd-tools-in">
        <label className="bd-search">
          <span className="bd-sr">Search builds</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
          <input type="search" value={q} placeholder="Search builds" autoComplete="off" spellCheck={false} onChange={e => setParams({ q: e.target.value })} />
        </label>
        <div className="bd-chips" role="group" aria-label="Show a kind">
          {chip('', 'All', builds.length)}
          {KINDS.map(k => chip(k.id, k.many, builds.filter(b => b.kind === k.id).length))}
        </div>
        <p className="bd-count" role="status">Showing {shown.length} of {builds.length}</p>
      </div>
    </div>}

    {shown.length === 0 ? <div className="bd-empty">
      <p>No builds match {q ? <>&ldquo;{q}&rdquo;</> : 'that'}{kind ? ` in ${many(kind)}` : ''}.</p>
      <button type="button" className="bd-chip" onClick={() => setParams({ q: '', kind: '' })}>Show all builds</button>
    </div> : <ul className="bd-cards">
      {shown.map(b => <li key={b.slug} className="bd-card" id={`build-${b.slug}`}>
        <h2><a href={`${base}/${b.slug}`}>{b.name}</a></h2>
        <p className="bd-summary">{b.summary}</p>
        <ul className="bd-tags" aria-label="Works with">{b.tools.map(t => <li key={t}>{t}</li>)}</ul>
        <p className="bd-meta">
          <span className={`bd-kind bd-kind-${b.kind}`}>{kindName(b.kind)}</span><span>v{b.version}</span><span>{b.license}</span><span>{b.fileCount} file{b.fileCount === 1 ? '' : 's'}</span>
          <span>Updated <time dateTime={b.updated}>{b.updatedLabel}</time></span>
        </p>
        <CardStats slug={b.slug} />
      </li>)}
    </ul>}
  </section>;
}
