/* The list of builds (/prototype/builds while it is a preview): the header, the count of each kind, then the shelf of cards.
   With nothing shared yet it says so plainly instead. base is where the pages live, so moving them is one change. */
import { SiteHeader } from '../masthead/site-header';
import { COPY, KINDS, toCard, type Build } from './builds';
import { Shelf } from './shelf';

export function BuildsIndex({ builds, base }: { builds: Build[]; base: string }) {
  return <div className="bm-page bd-page">
    <SiteHeader page="work" skipTo="bd-main" />
    <main id="bd-main" tabIndex={-1}>
      <header className="bd-hero">
        <p className="bd-eyebrow"><a href={COPY.eyebrow.href}>{COPY.eyebrow.label}</a></p>
        <h1>{COPY.title}</h1>
        <p className="bd-lede">{COPY.lede}</p>
        {builds.length > 0 && <dl className="bd-stats">
          {KINDS.map(k => { const n = builds.filter(b => b.kind === k.id).length; return <div key={k.id}><dt>{n === 1 ? k.one.toLowerCase() : k.many.toLowerCase()}</dt><dd>{n}</dd></div>; })}
        </dl>}
      </header>
      {builds.length > 0 ? <Shelf builds={builds.map(toCard)} base={base} /> : <div className="bd-empty bd-none">
        <p>{COPY.empty}</p>
        <a className="bd-button" href={COPY.eyebrow.href}>Back to {COPY.eyebrow.label.toLowerCase()}</a>
      </div>}
    </main>
  </div>;
}
