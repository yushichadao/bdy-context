# Security and Privacy Statement

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

This document is for users. It explains the read scope, sensitive implementations you should be aware of, local service boundaries and security hardening. For compliance red lines and modification constraints, see [COMPLIANCE_en.md](./COMPLIANCE_en.md); for credential priority and runtime mechanisms, see [OPERATIONS_en.md](./docs/OPERATIONS_en.md).

## Supported scope

The version marked as latest on GitHub Releases is the supported version; the specific version number can be found in `package.json` or on the Releases page. Older adapted versions no longer receive security fixes. This project only supports WorkBuddy / WorkBuddy Code on Windows desktop.

## Read scope

bdy-context is a local dashboard; parsing and display both happen on your machine. It reads only three categories of data:

1. JSONL session files generated locally by WorkBuddy / WorkBuddy Code, read-only, without modifying the originals. The scan root directories are resolved by the program from the product configuration and session database — no guessing directories and no full-disk search; local history root directories are recorded in `.bdy-roots.json` and explicit local configuration is written in `session-roots.txt`. Both may contain private paths and are excluded by `.gitignore`.
2. Credit consumption from the `session_usage` table in `~/.workbuddy/workbuddy.db`, opened read-only.
3. The balance of the currently logged-in account from the official workbuddy.cn credit API, queried read-only.

Session content, file paths, command records, Cookies and Tokens are never uploaded to external servers or written outside the project. The only outbound request is item 3. The API address can be overridden with `WORKBUDDY_ENDPOINT`.

## Sensitive implementations you should be aware of

Balance queries require a logged-in state. This project provides two automatic paths. They read the data of the user's own, local, logged-in account, but bypass the normal credential input interface:

- Desktop application path: On Windows, the bundled `bin/runtime/python/python.exe` executes `bin/lib/live-credits.py`, reading the current account's access token from the memory of the running WorkBuddy process. It is used only for this query — never written to disk, never logged, never sent out — and refreshes along with the desktop application. Only when the bundled runtime is missing does it fall back to `bin/lib/live-credits.exe`, which does not provide account identification.
- Browser login-state path: `bin/lib/browser-cookie.mjs` reads only the login Cookie for the workbuddy.cn domain from the local browser, read-only, never written back, and never matched against other sites.

If you do not want the automatic paths enabled, set `WORKBUDDY_NO_AUTO_CREDENTIALS=1` and use manually provided `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` instead, or provide `WORKBUDDY_CREDITS_JSON` directly to skip the API. When no data can be obtained by any path, the interface shows "Balance unavailable" and never fabricates numbers.

## Local service and keep-alive

The local service listens only on the loopback address and is not open to the external network. The system file-open entry point handles only local paths clicked by the user, never sends path content to any server, and fails explicitly when a path does not exist.

Keep-alive uses the Windows scheduled task `bdy-context-keepalive`, held by the Task Scheduler service, triggered at login, launching the guard process hidden via `wscript`. It only starts this skill's guard and service; it does not install system services, masquerade as system components, or establish hidden persistence. `keepalive off` deletes the task and stops the service. Scheduled task registration depends on the current user's permissions; when registration fails, the CLI prints the reason. Corporate policies disabling `schtasks.exe` or `wscript.exe`, a disabled Task Scheduler service, or the user not being logged in will all disable keep-alive; this project does not promise absolute persistence on any computer.

## Hardening measures

- Set `WORKBUDDY_NO_AUTO_CREDENTIALS=1` to disable automatic credential reading.
- Run `node bin/cli.mjs stop` when the dashboard is not in use, and `node bin/cli.mjs keepalive off` to fully shut down the persistent guard.
- Before sharing the directory, confirm there is no real session data under `app/data/`; the repository already excludes such data via `.gitignore`.
- When building from source, check that the `upstream/` tree hash has not been altered, to avoid introducing unexpected code; the authoritative value and verification command are in [PUBLISHING_en.md](./docs/PUBLISHING_en.md).

## Triage criteria for CodeQL alerts

CodeQL's default scan scope includes `bin/runtime/python/` bundled in the portable package. That is the CPython runtime and standard library distributed with the package — neither this project's adapter code nor part of the `upstream/` snapshot. For alerts in this part, the bundled standard library is uniformly left unchanged: patching it locally would fork from CPython and be overwritten on the next runtime upgrade. Upgrades follow official CPython releases.

Bundled runtime alerts that have been archived as contextual false positives have their individual reasons written in the corresponding alert closure notes, summarized as follows:

- TLS alert in `http/server.py`: `ssl.create_default_context()` is already a safe default; the rule does not trace through `wrap_socket()` to recognize the context passed in.
- MD5 / SHA-1 / SHA-256 alerts in `urllib/request.py`: these implement the `algorithm` values of RFC 7616 HTTP Digest, which are protocol requirements, not password storage hashes; the SHA-256 branch is likewise flagged by the rule.
- MD5 alert in `poplib.py`: the APOP (RFC 1939) protocol specifies MD5.
- Plaintext logging alert in `imaplib.py`: protocol tracing under `__debug__`, which this project does not enable and which does not touch account credentials.
- Plaintext output alert in `antigravity.py`: a CPython easter-egg module that prints xkcd geohash coordinates.
- Temp-file alerts in `asyncio/windows_utils.py` and `multiprocessing/connection.py`: `tempfile.mktemp()` is used only to generate named pipe and local socket addresses, creates no temporary file, and is original CPython code.

Two alerts in the project's own code are likewise archived as contextual false positives:

- `bin/collect.mjs` uses SHA-1 to compute a cache checksum for the local details file, only to decide whether to rewrite it; it involves no sensitive data and does not rely on collision resistance.
- `bin/lib/transcript.mjs` uses `JSON.parse` to decode escaped local media paths in sessions, wrapped in try/catch, with results constrained to absolute paths and known media extensions and validated by `fs.statSync`, so there is no injection sink.

Future alerts follow the same criteria: first determine whether the file belongs to the bundled runtime or the `upstream/` snapshot; only genuine risks in this project's adapter code lead to code changes, which are recorded in the adaptation list in [NOTICE_en.md](./NOTICE_en.md) without writing back to upstream sources.

## Reporting security issues

Please submit through GitHub's private vulnerability reporting first: https://github.com/yushichadao/bdy-context/security/advisories/new . Reports are visible only to maintainers by default, making them suitable for details not yet public; public Issues are only for non-sensitive matters. Please provide reproduction steps, affected files, impact scope and suggested fixes where possible, and do not paste real Tokens, Cookies, session content or local paths in public Issues.

Maintainers prioritize reports about unauthorized access to others' data, data exfiltration, credential retention or leakage, hidden persistence, and bypassing platform authorization.
