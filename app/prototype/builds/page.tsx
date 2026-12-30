import type { Metadata } from 'next';
import { BuildsIndex } from './index-page';
import { previewBuilds } from './examples';
import { indexMetadata } from './meta';
import '../loading/loading.css';
import '../masthead/masthead.css';
import './builds.css';

// The preview, out of search: the real builds (or the test builds in a test build of the site). The public page will pass the real builds and its own address.
const BASE = '/prototype/builds';
export const metadata: Metadata = indexMetadata(BASE, true);

export default function BuildsPreview() {
  return <>
    <link rel="preload" href="/fonts/loading/cinzel-700.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    <link rel="preload" href="/fonts/loading/hanken-grotesk-latin-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    <BuildsIndex builds={previewBuilds} base={BASE} />
  </>;
}
