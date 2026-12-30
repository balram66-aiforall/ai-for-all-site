import type { Metadata } from 'next';
import { SiteHeader } from '../masthead/site-header';
import { BuildsAdmin } from '../builds/admin';
import '../loading/loading.css';
import '../masthead/masthead.css';
import '../builds/builds.css';

const BASE = '/prototype/builds';

// Balram's view of the builds' downloads, ratings and comments. Never in search; the data behind it needs the admin key.
export const metadata: Metadata = { title: 'Builds admin | bAIram', robots: { index: false, follow: false } };

export default function BuildsAdminPage() {
  return <div className="bm-page bd-page">
    <SiteHeader page="work" skipTo="bd-main" />
    <main id="bd-main" tabIndex={-1}>
      <header className="bd-head">
        <nav className="bd-crumbs" aria-label="Breadcrumb"><ol><li><a href={BASE}>Builds</a></li><li><span aria-current="page">Admin</span></li></ol></nav>
        <h1>Builds admin</h1>
      </header>
      <div className="bd-admin-wrap"><BuildsAdmin base={BASE} /></div>
    </main>
  </div>;
}
