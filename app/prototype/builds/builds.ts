/* The builds pages: skills, agents and scripts Balram shares, each with its files, like a repository (Balram, Dec 28: "a page to
   share the builds, like my github repos"; then "lets build the page alone first"). The data comes from content/builds/ through
   scripts/build-builds.mjs. Made-up builds for the preview live apart, in examples.ts, so a public page can never import them. */
import data from './data/builds.json' with { type: 'json' };

export type BuildKind = 'skill' | 'agent' | 'script';
export type BuildFile = { path: string; id: string; lang: string; bytes: number; lines: number; text: string };
export type Build = {
  slug: string; name: string; kind: BuildKind; summary: string; tools: string[]; version: string; license: string;
  languages: string[]; zip: string; published: string; publishedLabel: string; updated: string; updatedLabel: string; repo?: string; readmeHtml: string;
  install: { tool: string; html: string }[]; changelog: { version: string; date: string; dateLabel: string; note: string }[];
  files: BuildFile[]; bytes: number;
};
// What a card on the list needs: everything but the files' text.
export type BuildCard = Pick<Build, 'slug' | 'name' | 'kind' | 'summary' | 'tools' | 'version' | 'license' | 'updated' | 'updatedLabel'> & { fileCount: number };

export const builds = data as Build[];
export const KINDS: { id: BuildKind; one: string; many: string }[] = [
  { id: 'skill', one: 'Skill', many: 'Skills' },
  { id: 'agent', one: 'Agent', many: 'Agents' },
  { id: 'script', one: 'Script', many: 'Scripts' },
];
export const kindName = (k: BuildKind) => KINDS.find(x => x.id === k)!.one;
export const toCard = ({ slug, name, kind, summary, tools, version, license, updated, updatedLabel, files }: Build): BuildCard =>
  ({ slug, name, kind, summary, tools, version, license, updated, updatedLabel, fileCount: files.length });
export const sizeLabel = (bytes: number) => bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
export const linesLabel = (n: number) => `${n} line${n === 1 ? '' : 's'}`;

// DRAFT (not yet approved): Balram to give his own wording for the lede; the title and eyebrow are the page's names.
export const COPY = {
  eyebrow: { label: 'The workshop', href: '/#projects' },
  title: 'Builds',
  lede: 'Skills, agents and scripts I have built and use. Each one comes with its files, how to use it and a download.',
  empty: 'Nothing has been shared here yet.',
} as const;
