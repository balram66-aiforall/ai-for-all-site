import type { Metadata } from 'next';
import { BuildsIndex } from '../builds/index-page';
import { indexMetadata } from '../builds/meta';
import '../loading/loading.css';
import '../masthead/masthead.css';
import '../builds/builds.css';

// The list with nothing shared yet, so the empty state can be seen and tested. Out of search, like the other previews.
const base = indexMetadata('/prototype/builds-empty', true);
export const metadata: Metadata = { ...base, title: 'Builds, empty | bAIram preview', openGraph: { ...base.openGraph, title: 'Builds, empty | bAIram preview' } };

export default function BuildsEmptyPreview() {
  return <BuildsIndex builds={[]} base="/prototype/builds" />;
}
