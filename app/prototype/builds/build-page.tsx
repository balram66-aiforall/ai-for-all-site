/* One build's page, laid out like a repository: name, kind and summary with Download .zip and View on GitHub; the file list,
   the README and how to use it; every file in full with line numbers and Copy; and an About column (what it works with,
   version, license, dates, downloads, rating, changelog) and the comments. Everything works without JavaScript except Copy,
   rating and comments. The download goes through /api/builds/download, which counts it and sends the browser to the .zip. */
import { SiteHeader, Arrow } from '../masthead/site-header';
import { COPY, kindName, linesLabel, sizeLabel, type Build } from './builds';
import { CopyFile } from './file-tools';
import { Comments, DownloadLink, Reception } from './feedback';

const README = 'README.md';
function DownIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14" /></svg>; }

export function BuildPage({ build: b, base }: { build: Build; base: string }) {
  const shown = b.files.filter(f => f.path !== README);
  return <div className="bm-page bd-page">
    <SiteHeader page="work" skipTo="bd-main" />
    <main id="bd-main" tabIndex={-1}>
      <header className="bd-head">
        <nav className="bd-crumbs" aria-label="Breadcrumb"><ol>
          <li><a href={COPY.eyebrow.href}>{COPY.eyebrow.label}</a></li>
          <li><a href={base}>{COPY.title}</a></li>
          <li><span aria-current="page">{b.name}</span></li>
        </ol></nav>
        <h1>{b.name}</h1>
        <p className="bd-lede">{b.summary}</p>
        <div className="bd-actions">
          <DownloadLink slug={b.slug} zip={b.zip} size={sizeLabel(b.bytes)}><DownIcon />Download .zip</DownloadLink>
          {b.repo && <a className="bd-button" href={b.repo} rel="noopener">View on GitHub <Arrow /></a>}
        </div>
      </header>

      <div className="bd-layout">
        <div className="bd-body">
          <section className="bd-section" aria-labelledby="bd-files">
            <h2 id="bd-files">Files</h2>
            <div className="bd-table-wrap">
              <table className="bd-filetable">
                <thead><tr><th scope="col">File</th><th scope="col">Type</th><th scope="col">Size</th></tr></thead>
                <tbody>{b.files.map(f => <tr key={f.path}>
                  <td><a href={`#${f.path === README ? 'bd-readme' : f.id}`}>{f.path}</a></td>
                  <td>{f.lang}</td>
                  <td>{linesLabel(f.lines)}, {sizeLabel(f.bytes)}</td>
                </tr>)}</tbody>
              </table>
            </div>
          </section>

          <section className="bd-section" aria-labelledby="bd-readme">
            <h2 id="bd-readme">README</h2>
            <div className="bd-prose" dangerouslySetInnerHTML={{ __html: b.readmeHtml }} />
          </section>

          {b.install.length > 0 && <section className="bd-section" aria-labelledby="bd-use">
            <h2 id="bd-use">Use it</h2>
            {b.install.map((s, i) => <section key={s.tool} className="bd-install" aria-labelledby={`bd-use-${i + 1}`}>
              <h3 id={`bd-use-${i + 1}`}>In {s.tool}</h3>
              <div className="bd-prose" dangerouslySetInnerHTML={{ __html: s.html }} />
            </section>)}
          </section>}

          {shown.length > 0 && <section className="bd-section" aria-labelledby="bd-code">
            <h2 id="bd-code">The files in full</h2>
            {shown.map(f => <figure key={f.path} className="bd-file" id={f.id} aria-labelledby={`${f.id}-path`}>
              <figcaption className="bd-file-head">
                <span className="bd-file-path" id={`${f.id}-path`}>{f.path}</span>
                <span className="bd-file-size">{linesLabel(f.lines)}, {sizeLabel(f.bytes)}</span>
                <CopyFile path={f.path} id={f.id} />
              </figcaption>
              {/* The numbers are a gutter of their own, hidden from screen readers and never copied; the text is sent once. */}
              <div className="bd-code" tabIndex={0} role="group" aria-labelledby={`${f.id}-path`}>
                <pre className="bd-gutter" aria-hidden="true">{Array.from({ length: f.lines }, (_, i) => i + 1).join('\n')}</pre>
                <pre className="bd-text"><code>{f.text}</code></pre>
              </div>
            </figure>)}
          </section>}

          <Comments slug={b.slug} />
        </div>

        <aside className="bd-about" aria-labelledby="bd-about" tabIndex={0}>
          <h2 id="bd-about">About</h2>
          <dl className="bd-facts">
            <div><dt>Kind</dt><dd>{kindName(b.kind)}</dd></div>
            <div><dt>Works with</dt><dd><ul className="bd-tags">{b.tools.map(t => <li key={t}>{t}</li>)}</ul></dd></div>
            <div><dt>Version</dt><dd>{b.version}</dd></div>
            <div><dt>License</dt><dd>{b.license}</dd></div>
            <div><dt>Files</dt><dd>{b.files.length}, {sizeLabel(b.bytes)}</dd></div>
            <div><dt>First shared</dt><dd><time dateTime={b.published}>{b.publishedLabel}</time></dd></div>
            <div><dt>Updated</dt><dd><time dateTime={b.updated}>{b.updatedLabel}</time></dd></div>
          </dl>
          <Reception slug={b.slug} name={b.name} />
          <h3>Changelog</h3>
          <ol className="bd-changelog">{b.changelog.map(c => <li key={c.version}>
            <p><b>{c.version}</b> <time dateTime={c.date}>{c.dateLabel}</time></p>
            <p>{c.note}</p>
          </li>)}</ol>
        </aside>
      </div>

      <p className="bd-foot"><a href={base}>All builds</a></p>
    </main>
  </div>;
}
