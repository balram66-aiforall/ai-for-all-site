# Builds

One folder per build Balram shares (a skill, an agent or a script). The folder name is the build's address: `content/builds/<name>/`
becomes `/builds/<name>`. Run `node scripts/build-builds.mjs` after any change.

Each folder holds:

- `build.json`: the card and page details (name, kind, summary, tools, version, license, published, updated, changelog;
  optional repo and install steps). See `content/builds-examples/` for the shape. It is not shared as a file.
- `README.md`: shown as the build's README and shared with the files.
- The build's own files, in any folders. Text only; up to 200 KB each and 1 MB in all.

The script refuses to write the data if any file holds an internal name or host, a key or token, a home folder path, or
an em or en dash.
