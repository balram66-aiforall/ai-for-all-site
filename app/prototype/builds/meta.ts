/* Page details for the builds pages: titles, descriptions and the SoftwareSourceCode data a search engine reads. preview: the
   pages under /prototype stay out of search (noindex) until real builds move to their public address. */
import type { Metadata } from 'next';
import { personId, siteUrl } from '../../seo';
import { COPY, kindName, type Build } from './builds';

const robots = (preview: boolean) => preview ? { index: false, follow: false } : { index: true, follow: true };
export const indexMetadata = (base: string, preview: boolean): Metadata => {
  const title = `${COPY.title} | bAIram | Balram R.`;
  return { title, description: COPY.lede, alternates: { canonical: base }, robots: robots(preview),
    openGraph: { title, description: COPY.lede, url: base, type: 'website' } };
};
export const buildMetadata = (b: Build, base: string, preview: boolean): Metadata => {
  const title = `${b.name}: ${kindName(b.kind)} | ${COPY.title} | bAIram`;
  const url = `${base}/${b.slug}`;
  return { title, description: b.summary, alternates: { canonical: url }, robots: robots(preview),
    openGraph: { title, description: b.summary, url, type: 'article' } };
};
export const buildData = (b: Build, base: string) => ({
  '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', '@id': `${siteUrl}${base}/${b.slug}#build`,
  name: b.name, description: b.summary, url: `${siteUrl}${base}/${b.slug}`, version: b.version, license: `https://spdx.org/licenses/${b.license}.html`,
  ...(b.languages.length ? { programmingLanguage: b.languages } : {}), datePublished: b.published, dateModified: b.updated, keywords: [kindName(b.kind), ...b.tools].join(', '),
  ...(b.repo ? { codeRepository: b.repo } : {}),
  author: { '@type': 'Person', '@id': personId, name: 'Balram R.', url: siteUrl },
});
