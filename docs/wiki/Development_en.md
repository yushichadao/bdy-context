# Development and Release
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Rebuild from source

The repository tracks the source code, the bundled Node and Python runtimes, and stub data. It does not track the `dist/web/assets/` build artifacts, real snapshots under `app/data/`, or local runtime files.

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

After changing frontend source you must rebuild for the artifacts in the Release package to take effect. The build writes only to `dist/web/` and does not modify `upstream/`.

## Build-time rewriting

The Vite build-time transform connects the upstream interface to the local implementation, including the API shim, credits wording, token footer standard, update notices and version badge. The transform relies on string or regex matching against upstream source, so after an upstream upgrade every match must be verified item by item; the whole package cannot be overwritten blindly.

## The upstream boundary

`upstream/` is a snapshot of the dsh-context source, kept verbatim and never edited directly. The authoritative tree hash value and the verification command are maintained only in the repository's `docs/PUBLISHING.md`. The porting target is the project itself, not a complete snapshot of a specific upstream version.

## Release process

1. Confirm the version is synced with upstream, currently 0.89.0.
2. Rebuild and verify that the main bundle matches the three installation directories.
3. Generate a portable package containing no `.git`, `node_modules` or real session data.
4. Create or overwrite the GitHub Release asset of the same name and update the SHA256.
5. The official site is built from the `/docs` directory of the main branch; changes to `docs/index.html` go live automatically.

For release boundaries and the checklist, see the repository's `docs/PUBLISHING.md`.

Back to [Wiki Home](Home).
