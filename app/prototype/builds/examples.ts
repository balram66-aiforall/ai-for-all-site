/* Made-up builds for the preview only (/prototype/builds), from content/builds-examples/. tests/release-guard.mjs fails if
   anything outside the preview imports this file, so they never reach a public page. */
import data from './data/examples.json' with { type: 'json' };
import type { Build } from './builds';

export const exampleBuilds = data as Build[];
