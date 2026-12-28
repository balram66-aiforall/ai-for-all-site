import type { Metadata } from 'next';
import { BuildsIndex } from './index-page';
import { exampleBuilds } from './examples';
import { indexMetadata } from './meta';
import '../loading/loading.css';
import '../masthead/masthead.css';
import './builds.css';

// The preview: the made-up builds, out of search. The public page will pass the real builds and its own address.
const BASE = '/prototype/builds';
export const metadata: Metadata = indexMetadata(BASE, true);

export default function BuildsPreview() {
  return <>
    <link rel="preload" href="/fonts/loading/cinzel-700.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    <link rel="preload" href="/fonts/loading/hanken-grotesk-latin-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    <BuildsIndex builds={exampleBuilds} base={BASE} />
  </>;
}
