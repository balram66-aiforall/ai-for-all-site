/* The builds the preview (/prototype/builds) shows. Made-up test builds (tests/fixtures/builds/) are in data/examples.json only
   while the site is built for the tests (node scripts/build-builds.mjs --fixtures); otherwise it is empty and the preview shows
   the real builds. tests/release-guard.mjs fails if the file holds a test build, or if anything outside the preview imports it. */
import data from './data/examples.json' with { type: 'json' };
import { builds, type Build } from './builds';

export const exampleBuilds = data as Build[];
export const previewBuilds = exampleBuilds.length ? exampleBuilds : builds;
