import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '../../../seo';
import { BuildPage } from '../build-page';
import { exampleBuilds } from '../examples';
import { buildData, buildMetadata } from '../meta';
import '../../loading/loading.css';
import '../../masthead/masthead.css';
import '../builds.css';

const BASE = '/prototype/builds';
type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => exampleBuilds.find(b => b.slug === slug);

// Only builds that exist get a page; any other name answers 404.
export function generateStaticParams() { return exampleBuilds.map(b => ({ slug: b.slug })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = find((await params).slug);
  return b ? buildMetadata(b, BASE, true) : { title: 'Not found | Builds | bAIram', robots: { index: false, follow: false } };
}

export default async function BuildPreview({ params }: Props) {
  const b = find((await params).slug);
  if (!b) notFound();
  return <>
    <link rel="preload" href="/fonts/loading/hanken-grotesk-latin-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    <JsonLd data={buildData(b, BASE)} />
    <BuildPage build={b} base={BASE} zips="/prototype/builds-files" />
  </>;
}
