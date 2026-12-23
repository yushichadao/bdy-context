# Security and Privacy
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Read scope

Context Dashboard is a local dashboard; parsing and display both happen on your machine. It reads only three kinds of data:

1. The JSONL session files that WorkBuddy / WorkBuddy Code generate locally, read-only, without modifying the original text.
2. The credit usage in the `session_usage` table of `~/.workbuddy/workbuddy.db`, opened read-only.
3. The current logged-in account's own balance from the official workbuddy.cn credits API, queried read-only.

Session content, file paths, command records, cookies and tokens are not uploaded to any external server and are not written anywhere outside the project. The only outbound request is item 3.

## Sensitive implementation

The automatic path for balance queries reads the token or workbuddy.cn domain cookie of the locally logged-in account, only for that query; it is not written to disk, written to logs, or sent out. Setting `WORKBUDDY_NO_AUTO_CREDENTIALS=1` disables the automatic path.

The local service listens only on the loopback address and is not open to the external network. The system file-open entry handles only local paths that the user clicks and does not send path content to any server.

## Hardening measures

- When not using the dashboard, run `node bin/cli.mjs stop`.
- To fully shut off the resident watcher, run `node bin/cli.mjs keepalive off`.
- Before sharing the directory, confirm there is no real session data under `app/data/`.
- When building from source, check that the `upstream/` tree hash has not been altered; the authoritative value is in the repository's `docs/PUBLISHING.md`.

## Reporting security issues

Prefer a private report at https://github.com/yushichadao/bdy-context/security/advisories/new. Public Issues are only for non-sensitive problems; do not paste real tokens, cookies, session content or local paths.

Back to [Wiki Home](Home).
