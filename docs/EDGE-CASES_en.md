# Master Table of Edge Cases and Solutions

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

This document is the master table of edge cases: it covers only problems already encountered and solved, plus parts explicitly declared as not promised, listed by "symptom / cause / resolution / location". For the comparison of differences see [DIFFERENCES_en.md](./DIFFERENCES_en.md), for runtime mechanisms see [OPERATIONS_en.md](./OPERATIONS_en.md), and for verification criteria see [PUBLISHING_en.md](./PUBLISHING_en.md).

Review date: 2026-12-05. The adapted version follows `package.json`.

## I. Runtime environment and distribution

| Edge case | Cause | Solution | Location |
| --- | --- | --- | --- |
| Target machine has no Node, npm, Python or node_modules | The portable package must work out of the box | Bundles Node 22 and slim Python 3.14, does not read the system PATH or write the registry; daily operation needs no node_modules | `bin/runtime/node.exe`, `bin/runtime/python/` |
| Bundled Python fails to start due to missing native dependency DLLs | `_ctypes` needs libffi and `_ssl` needs libcrypto/libssl | Packaged together with libffi-8, libcrypto-3-x64, libssl-3-x64, zlib1 and sqlite3 | `bin/runtime/python/DLLs/` |
| `import` lines in `python314._pth` are ignored and raise errors | That format recognizes only paths, not import execution | Remove the import lines and bootstrap pywin32 via `sitecustomize.py` instead | `bin/runtime/python/` |
| Chinese output from the credit helper becomes garbled on the Node side | Bundled Python writes stdout as GBK by default | `sys.stdout.reconfigure(encoding='utf-8')` in the script, with the caller passing `PYTHONIOENCODING=utf-8` | `live-credits.py`, `credits.mjs` |
| Package size grows from 31MB to 34MB after several runs | Python writes `__pycache__` | Set `PYTHONDONTWRITEBYTECODE=1` when invoking and exclude the cache in `.gitignore` | `credits.mjs`, `.gitignore` |
| Bundled runtime missing | The user received an incomplete directory | Fall back to system Python, then to the older `live-credits.exe`; the exe has no account identification and is treated as "unverified" | `credits.mjs` |
| Keep-alive wrapper script contains a local absolute path and points to the wrong place on another computer | The script hard-codes the install directory | `writeLauncherVbs()` generates it dynamically at scheduled task registration from the current `process.execPath` and ROOT, and it is not packaged | `bin/lib/autostart.mjs` |
| Stale-hash JS/CSS remains in the portable package after multiple builds | The build does not clean the directory | At the end of the build, build a whitelist from `index.html` and the main bundle's dynamic imports and remove old artifacts outside the list one by one; Shiki language packs are kept by reference | `vite.config.mjs`, PUBLISHING checklist |
| Build-time transforms silently fail after an upstream upgrade | Transforms rely on string and regex matching | All 27 transforms record hit counts, and at the end of the build the required list is checked; a zero hit count raises an error; `upstream/` remains byte-for-byte unchanged | `vite.config.mjs`, UPSTREAM |
| macOS, Linux, pure browser deployment | Code paths depend on Windows processes, registry-like directories and system programs | Explicitly unsupported, no pretense of cross-platform support | README supported scope |

- Update check falsely reports offline: A single 6s timeout on the GitHub API was too brittle; Retry once, degrade to the releases/latest page, and add a self-hosted source; `bin/lib/update-check.mjs`


## II. Startup, service and keep-alive

| Edge case | Cause | Solution | Location |
| --- | --- | --- | --- |
| Opening with a static file server shows only an empty shell | All data goes through `/api/dsh-context/*`, which a static server does not provide | The local service must be started with `open` or `serve` | README, OPERATIONS troubleshooting table |
| Port occupied | Another program is using 4178 | The system assigns a free port; use `keepalive status` to check the actual port and `.bdy-guard.log` to judge foreign occupation | `bin/cli.mjs`, guard |
| Service fails to start | Errors are not visible in the foreground | Run `serve --port 4178` in a terminal to expose the exception directly | OPERATIONS troubleshooting table |
| Repeated `open` starts multiple services | No reuse check | Reuse only when the state file port matches, the pid is alive and `/ping` returns `service==='bdy-context'` | `bin/cli.mjs` |
| Browser does not show the page for a long time after startup | Service starts slower than the probe window | Probe every 200ms for 8 seconds; on timeout, prompt to use `serve --port` to check errors | `bin/cli.mjs` |
| Service is force-killed or crashes | The process is gone | The guard checks every 60 seconds, rebuilds if necessary and waits 8 seconds for confirmation, with `stdio:'ignore'` and `unref()` so it is not attached to a terminal | `bin/guard.mjs` |
| On-disk code updated but the old service is still running | The process loaded the old code | `codeVersion` fingerprint detects the change and rebuilds automatically in the next round without a manual restart | `bin/guard.mjs` |
| Multiple guards running simultaneously | Duplicate registration or manual start | A single-instance lock ensures only one guard | `bin/guard.mjs` |
| Old "Startup" folder entry duplicates the new scheduled task | Leftover from a historical version | `keepalive on` automatically retires the old startup entry | `bin/lib/autostart.mjs` |
| Scheduled task registration fails | Insufficient permissions, corporate policy disabling `schtasks.exe` or `wscript.exe`, Task Scheduler service disabled, user not logged in, or security software blocking | CLI prints the specific reason; the dashboard can still be opened manually with `open`, without falsely claiming persistence | `bin/lib/autostart.mjs`, various documents |
| User does not want persistence | Keep-alive is an actively registered capability | `stop` only stops the service and keeps the task; only `keepalive off` deletes the task and stops the service | README, OPERATIONS |
| After `stop`, a leftover guard starts the service again | The guard read stale state | `stop` writes `.bdy-stopped` so the guard stays silent that round; the next `open` clears the marker | `bin/cli.mjs`, `bin/guard.mjs` |
| Absolute persistence on any computer | Controlled by external permissions and policies | Explicitly not promised; only truthful printing on registration failure is promised | SECURITY, README |
| Update badge never lights up | The upstream client has a `/version` check and updatePill, but the portable package's local service has no such route and the shim hard-codes `updateAvailable:false` | Add `/version` on the server, query releases latest with Node's built-in https and cache for 1 hour; the shim forwards to the server, and static snapshot mode also gives an actionable update prompt | `bin/lib/update-check.mjs`, `bin/cli.mjs`, `app/api-shim.js` |
| Badge shows `vv0.99.0` | Upstream updatePill adds `v` itself, so a tag returned with `v` becomes a double prefix | The server uniformly outputs a purely numeric version and the client strips a leading `v` once more when decoding; network, cache and failure fallback paths are all normalized | `bin/lib/update-check.mjs`, `vite.config.mjs` |
| GitHub unreachable | Update checks depend on the GitHub releases API; VMs or intranets may not connect | The server returns `failed=true` and `note`, the badge shows "update check failed" and provides a path: you can ask me to update this skill in a WorkBuddy or WorkBuddy Code conversation, or open the GitHub release page and download it manually | `bin/lib/update-check.mjs`, `vite.config.mjs`, `app/api-shim.js` |
| Update prompt only notifies, does not install | The portable package has no local plugin marketplace; the project's own repository has not publicly published releases | Checks and badge links uniformly point to `yushichadao/bdy-context` releases latest; when unpublished, no fake version is shown, nothing is downloaded and no local file is replaced | `bin/lib/update-check.mjs`, `vite.config.mjs` |
| Project's own repository has no version but `v0.99.0` is displayed | After switching to the project's own repository, the local cache still held upstream dsh-context's `latest=0.99.0`; the old cache did not record the repository source and continued to be reused via the 404 fallback path | Write a `repo` field into the cache and invalidate it on a repository mismatch at read time; on a 404 (unpublished) delete the cache, do not reuse the old latest, return `updateAvailable:false` and `failed:false`, and the badge is not shown | `bin/lib/update-check.mjs` |
| Clicking the badge does not go to GitHub | Upstream `openPluginSettings` hits the host's `openBundle` and `preventDefault`s the <a> link | Remove that click interception at build time so the badge opens the GitHub release page directly | `vite.config.mjs`, `app/main.jsx` |
| Controlled upstream timeline update not synchronized | Upstream 0.87.2/0.99.0 added wheel zoom, a persistent scrollbar and timeline animation replay, but this port is not clean upstream and has many build-time rewrites and WorkBuddy credit customizations, so it cannot be overwritten wholesale | Take only `wheel.ts`, `timelineZoom.ts`, `overscroll.ts`, `tip.tsx`, the two timeline components and `timelineChart.css`; merge only `timeline.overviewTip`/`zoomReset` in each language; keep `overviewPanel.tsx`, the balance component and wording local to avoid introducing a two-source dropdown | `upstream/client/`, `dist/web/` |

- Scheduled task on a Chinese path reports 80070002: VBS written as UTF-8 without BOM; WSH decodes it as ANSI and garbles the path; Write UTF-16LE with BOM; `bin/lib/autostart.mjs`

- Garbled message when task registration fails: `schtasks` outputs GBK on Chinese Windows, decoded as UTF-8; Read Buffer as GBK and normalize access denied; `bin/lib/autostart.mjs`

- Repeated PowerShell popups: Cookie decryption child process did not hide its window; Add `windowsHide: true` to the child process; `bin/lib/browser-cookie.mjs`


## III. Session directories and output files

| Edge case | Cause | Solution | Location |
| --- | --- | --- | --- |
| User places conversation directories in non-default locations | Product configuration and workspace can change | Unified discovery from five sources: the config directory environment variable, `defaultWorkspacePath` in `app-config.json`, session database cwd, `.bdy-roots.json` history and explicit user configuration | `bin/lib/transcript.mjs` |
| User changed the cache directory | The product may not save the old path | Each collection writes automatically resolved root directories to `.bdy-roots.json`, capped at 400 entries, and old locations continue to be scanned | `bin/lib/transcript.mjs` |
| Moved before installing the skill and the product left no trace | The old path has no local record, so the program cannot know it | Automatic recovery is impossible; the user must write `session-roots.txt` or pass `--roots` once | README, OPERATIONS troubleshooting table |
| One-time `--roots` pollutes history | Temporary directories should not be scanned long-term | `--roots` is not persisted; only automatically resolved directories enter history memory | `bin/collect.mjs` |
| Full-disk search is slow and may overreach | Directory discovery should not rely on guessing | Open read-only and limit the number of cwds, adding only `.workbuddy/sessions`, `.codebuddy/sessions` and `.codebuddy/logs` | `bin/lib/transcript.mjs` |
| User scatters output files | Output paths are outside the project | Locate them by the absolute paths of file operations in transcripts, with no output directory configuration | README |
| Local private paths get committed | Historical directory configuration may contain sensitive paths | Put `.bdy-roots.json` and `session-roots.txt` in `.gitignore` so they are not version-controlled | `.gitignore` |
| Session database is read-only and has an abnormally large number of cwds | Avoid slowing down scanning and overreach | Limit the number of cwds and open read-only | `bin/lib/transcript.mjs` |

## IV. Collection and data consistency

| Edge case | Cause | Solution | Location |
| --- | --- | --- | --- |
| No snapshot on first open | The release package contains only stubs | Run one collection synchronously inside `open`, then start the service | `bin/cli.mjs` |
| Large sessions parse slowly | Parsing from scratch each time is expensive | Append to the cache by byte offset so unchanged sessions hit directly | `~/.workbuddy/cache/bdy-context-analysis-v2` |
| A single transcript fails to parse | An individual file is corrupted | Skip that file without interrupting the overall collection | `bin/collect.mjs` |
| Collection subprocess hangs | File anomaly or stall | 180-second timeout plus stage stall detection | `bin/collect.mjs` |
| Crash mid-write produces a partial snapshot | Direct overwrite would corrupt old data | Write results to a temporary file and then rename atomically | `bin/collect.mjs` |
| Session is still growing | A one-time snapshot becomes stale | Dirty flags plus 15-second throttled incremental collection, with 1.5-second debounce on file watching | Service and watcher |
| User clicks manual refresh frequently | The manual path is a full rescan | State clearly that `--full` is not for routine refresh and the automatic path is the incremental one | DIFFERENCES known items |
| Duplicate subagent sessions or anchor conflicts | Parent and child sessions numbered independently can collide | Merge subagents into the parent session using contiguous, non-overlapping seq spaces | `bin/collect.mjs` |
| First paint waiting for a full snapshot is too slow | Details contain a large amount of data | `/live` first provides a lightweight `tier=base` index, details are filled in the background and polled every 10 seconds | Frontend, `bin/cli.mjs` |
| Empty gap before details arrive | Lazy loading has an intermediate state | A build-time transform changes it to a clear loading prompt | `vite.config.mjs` |
| No service or no data | Static shell or empty account | Keep the empty shell and preserve the real state, without showing fake data | `app/api-shim.js` |
| Upstream requires a server-side delta | This project has no server-side incremental source | `delta` always returns null so upstream falls back to local snapshot diffing | DIFFERENCES known items |
| Provider values confused with reconstructed values | The two sets of semantics come from different sources | Prompt/output already persisted in session files are shown separately as actual values, with no request to the provider; composition items reconstructed at roughly 4 characters ≈ 1 token plus fixed overhead are marked as estimates | README |
| Footer still says DeepSeek Harness tokenMeter | The upstream i18n `footer` text describes the built-in tokenMeter and provider reporting, which does not match this port's data source, and the build had not rewritten it | Add `native-token-footer-transform` to rewrite all eight languages uniformly to local fixed-density estimation and session-persisted usage; the README is synchronized to the same semantics | `vite.config.mjs`, README_en.md |
| Archived WorkBuddy sessions cannot be recognized | Archived session body JSONL is still collected normally under `~/.workbuddy/projects`, but the "archived" status exists only as `status='archived'` in the session database; the dashboard originally hard-coded `archived:false`, an archived count of 0, and "archived only" returned empty | During collection, query the session database read-only for the set of archived ids and have `toTimeline` mark sessions with `archived`; the shim filters and counts by the marker, and the overview card shows "Archived" | `bin/lib/transcript.mjs`, `bin/collect.mjs`, `app/api-shim.js` |
| 6 archived but 2 shown | The overview's default time window is the last 30 days and upstream treats `archivedScoped` as an "includes N archived" subtitle; only 2 of the 6 archived fall in that window, and the status itself is correct | Change the archived count to the total number of archived sessions while keeping `archivedInRange` for the in-window count; "archived only" is no longer truncated by the default time window, while an explicitly selected day/calendar still applies | `rowMatchesScope` and `summaryValue` in `app/api-shim.js` |

- Empty last message on session card: User text is after the closing `system-reminder` tag; the old logic only recognized `user_query`; Recognize text after the closing tag and emit `lastUser`; `bin/lib/transcript.mjs`, `bin/collect.mjs`

- Fixed data still shows the old value: Detail cache was not invalidated; `collect --full` forces a rebuild of the detail cache; `bin/cli.mjs`


## V. Interface, geometry and system interaction

| Edge case | Cause | Solution | Location |
| --- | --- | --- | --- |
| Long lists break out of cards and push the paginator away | Upstream components' own height strategy | `vh` fixed viewport, internal scrolling, same-row flex stretch, with extra height absorbed by the list viewport | `app/shell.css` |
| Gap between the paginator and the list bottom is too large | Card height is stretched by the paginator | Pin the paginator to the card bottom with only 6px between list and paginator; `margin-top:0` | `app/shell.css` |
| Browser column and timeline bottoms are misaligned | The two columns' card structures differ | The frontend reads the difference between their bottom values into a CSS variable; re-check after card structure changes | `app/main.jsx` |
| Scrolling up from the page bottom repeatedly snaps back to the bottom | Chromium scroll anchoring combined with virtual-list scrollTop compensation | Set `overflow-anchor:none` on the scroll container in CSS; a build-time transform limits anchor compensation to force refreshes only | `app/shell.css`, `vite.config.mjs`, both dist locations |
| Extra horizontal and vertical scrollbars appear in timeline details | The host layer once set a 168px max height on `.lc-detail`, where `overflow-y:auto` made `overflow-x` compute to auto, and negative margins on the summary row created horizontal overflow | Remove the height cap and let details expand naturally; the content is a single-line summary plus legend and is bounded in height | `app/shell.css`, both dist locations |
| Laggy when resizing | ResizeObserver self-triggering | Observe only the timeline card and throttle with rAF | `app/main.jsx` |
| Cross-day or very long session durations are hard to read | The native format can produce things like `94d` | Localize timestamps by browser language, use unbounded `H:MM:SS` for active duration and exclude idle time over 30 minutes | `app/main.jsx` |
| Token semantics do not show how much is results versus calls | Upstream toolCalls slice | Split into two rows: toolResults and toolCalls | `app/main.jsx` |
| Context stacked bar total does not match the window total | Inconsistent category scaling | Scale the five categories by the largest remainder method | `app/main.jsx` |
| Trace page entry stops working | Upstream depends on host capabilities | Delete the whole page with no entry remnants left in the bundle | `vite.config.mjs` |
| Prompt prefix/suffix setting has no effect | WorkBuddy/WorkBuddy Code have no corresponding host interface | Remove the setting from all eight languages, clean up the corresponding keys at build time, and leave upstream source files unchanged | `app/main.jsx`, `vite.config.mjs` |
| Calendar popover drifts with scrolling | The portal is attached to the body | Change it to an inline panel anchored next to the trigger | `app/main.jsx` |
| Clicking `.md` and similar extensions does nothing | The system pops a hidden "Choose a program" dialog | Sniff the first 8KB and send plain text to `notepad.exe` | `bin/cli.mjs` |
| Folder window is not visible | `windowsHide:true` also hides Explorer | Do not pass hidden-window parameters when opening directories | `bin/cli.mjs` |
| Attachment paths containing `&`, `%` and `+` are truncated | The URL is decoded twice | Decode attachment addresses with a single-layer `searchParams.get('path')` | `bin/cli.mjs` |
| Non-existent path silently jumps | The frontend cannot determine it | Return an explicit failure and prompt the user | `bin/cli.mjs`, `app/main.jsx` |
| Wording missing in some of the eight languages | New explanations not synchronized | Fill in every new key in all eight language dictionaries | `app/main.jsx` |
| Plugin info skewed by ordinary changes | frontmatter display fields are sensitive | Do not adjust them with ordinary UI changes; preserve attribution and upstream links | `SKILL.md`, adapters, COMPLIANCE |

## VI. Credits, accounts and same-identity verification

| Edge case | Cause | Solution | Location |
| --- | --- | --- | --- |
| Browser not logged in to WorkBuddy | The balance API cannot obtain a login state | Degrade by source to a snapshot or local record, explicitly stating the source and "not logged in" rather than leaving blanks for the user to guess | `credits.mjs`, settings page notes |
| Desktop still logged in but browser is not | The two login states are independent | The desktop process token path can still retrieve a real-time balance, unaffected by the browser | `credits.mjs` |
| Credit API 401 misreported as a timeout | The helper script swallows HTTPError and produces no output, so the outer deadline fires first | The helper outputs only structured errors (status code and non-sensitive statement), and the collector preserves the real reason in logs and settings page notes | `live-credits.py`, `credits.mjs`, `collect.mjs` |
| A VM with only WorkBuddy gets a token with `app_type=codebuddy` | Both desktop clients share the same Keycloak client identifier, so it cannot determine the credential source; such tokens are valid in themselves, and tests show a 200 response when the same token carries a desktop UA | Stop pre-filtering JWTs by `aud/app_type`; instead collect all non-expired tokens, deduplicate by claims and try each type; the error summary reports the distribution of claim types | `live-credits.py`, `credits.mjs` |
| Valid in-memory token still gets 401/403 | The APISIX gateway identifies desktop clients by `User-Agent`; without a UA it returns 403 even with a correct Bearer token, and without `X-User-Id` it returns 401 | The helper always sends `User-Agent: WorkBuddy/1.0` (tested to pass) and `X-User-Id`; the path uses `/billing/meter/get-user-resource-summary` without `/v2` | `live-credits.py` |
| After switching machines all tokens return 401 while the same code succeeds on the host | The desktop client's `X-User-Id` comes from `account.uid` returned by `GET /console/accounts` (injected by a request interceptor), not the JWT's `sub`; on the host the two happen to match but on the VM they do not, so every request carries the wrong user id | First call `/console/accounts` with the same token to get the real uid (prefer personal accounts) and use it as `X-User-Id`; skip tokens that get 401/403 from that endpoint to save a request; fall back to the JWT `sub` only on network/parse failure; both success and error summaries report the uid source for diagnosis | `live-credits.py` |
| The desktop Electron Cookie store cannot be read read-only | WorkBuddy's runtime holds an exclusive lock on `app/session/Network/Cookies`, and Edge/Chrome paths do not exist on that machine | Keep the existing degradation and do not fabricate a balance; logs explicitly state which credential types were tried, to distinguish "wrong type" from "no credential" | `browser-cookie.mjs`, `live-credits.py` |
| Multiple accounts on one machine | Tokens, browser Cookies and the local database may belong to different people | Convert accounts on both sides to SHA-256 keys keeping only the last four digits; if keys differ, do not show balance and local consumption side by side, write a clear reason and exclude consumption from other local accounts | `attachIdentity` in `credits.mjs` |
| One account on multiple machines (including cloud) | The local database records only this machine | Change the wording to "cumulative consumption on this machine" and note that it excludes other devices and the cloud | Eight-language dictionaries |
| Balance and local consumption belong to different people | Strong verification failed | Remove `history`, rewrite `localOnly` with a clear reason, and never associate by default | `credits.mjs` |
| Snapshot has no account identification | Cannot verify when reusing an old snapshot | Snapshots store only the key and tail digits; when an old snapshot has no verification field, treat it as "not yet verified" and do not show consumption side by side | `credits.mjs`, frontend compatibility |
| After background polling the same-identity status changes from same to mismatch and the account tail digits disappear | On a cache hit, re-verification passed only the hash key and not the snapshot's `account.tail`, so the tail was cleared; if the key then fails to match, mismatch is shown | Both the cache and snapshot paths pass `account.key` and `account.tail` together to `attachIdentity`; when the key matches but the tail is missing, fall back to the locally recorded tail, and when genuinely inconsistent write out both tails | `credits.mjs`, `bin/collect.mjs` |
| Collection reports "credit API timeout" but the gateway actually returned 401 | The helper had a 12s single-request timeout and up to 40 attempts, plus about 7s of memory scanning, breaking the Node collector's 20s deadline before structured errors could be output | Give the helper a 14s total budget with 4s per request capped by the remaining budget, stopping early when exhausted; the error summary reports scan/total time and budget status so logs show the time distribution directly | `live-credits.py`, `credits.mjs` |
| On slow machines the scan budget is cut off too early and valid tokens all return 401 | Scanning all 10 processes takes about 18.6s; the old logic scanned for 9s, exited after finding 12 tokens, the regex cap of 1500 characters truncated a real token of about 1658 characters, and the outer 20s deadline was shorter than the inner 30s timeout. It was not a wrong token type, not expiration, and not a wrong uid | Increase the scan budget from 9s to 25s and requests from 5s to 8s; relax the regex to 4000 characters and allow `%`, removing the 12-token early exit; prioritize tokens by `/realms/copilot` + `aud=account`; change the outer deadline from 20s to 42s and the inner timeout from 30s to 38s (with explicit values in `cli.mjs` updated accordingly); still emit a structured scan error when errors is empty | `live-credits.py`, `collect.mjs`, `credits.mjs`, `bin/cli.mjs` |
| One failed refresh zeroes the credits on the page | After a 401/timeout `loadCredits` returns a degraded object with remaining=0 and balanceKnown=false, and `collect` unconditionally writes it into `credits.json` and `live-index.json`, overwriting the previously valid real snapshot; the dashboard reads only live-index, so credits drop to zero | Degraded results no longer overwrite a valid snapshot: the local snapshot is reused as `api:snapshot`, preserving the original value and updatedAt and marked non-real-time; only real API responses are written as real-time sources | `reuseSnapshot` in `credits.mjs`, `loadCreditsCached` in `collect.mjs` |
| Same account on a different machine is rejected while a different account on the same machine is allowed | machineKey treats the "machine" as identity: a cloned package has a different key on another machine, so even its own balance cannot be read; conversely, switching accounts on the same machine gives the same key and misappropriates the previous account's balance | Change snapshot identity to the account: derive the key from `sessions.user_id` (current session first, then most recently active, then fall back to `storage/user-<uid>`), and require the snapshot's `account.key` to equal the current account key; the same account across machines may reuse, a different account on the same machine is rejected, and old key-less snapshots are always rejected | `currentAccountId`/`snapshotBelongsHere` and `reuseSnapshot` in `credits.mjs`, `collect.mjs` |
| Snapshot reuse is passed off as real-time data | The old logic reused snapshots with the `api:desktop-live` origin wording ("real-time data"), so users could not tell whether the balance was just fetched or hours old | Uniformly mark reuse as `api:snapshot`, show "last successfully retrieved credit snapshot on this machine (not real-time)" in the interface and prioritize showing the snapshot time; `balanceKnown` stays true but the source is honest | `credits.mjs`, `app/main.jsx`, both dist locations |
| CLI live override bypasses verification | The overlay once wrote all local consumption back into history unconditionally | Have both `overlayLiveSpend` and the cache-hit branch reuse `attachIdentity` | `bin/cli.mjs` |
| No data at all | Not logged in, no credentials, no local database | Show "Balance unavailable" and never fabricate numbers | `credits.mjs` |
| Cloud with no desktop process and no local database | Only explicit configuration can help | If unavailable, state clearly that no credit data is available | `credits.mjs` |
| Automatic credentials are a sensitive implementation | They bypass the normal credential input interface | Document both paths in SECURITY/COMPLIANCE and provide `WORKBUDDY_NO_AUTO_CREDENTIALS=1` for one-step disabling | SECURITY, COMPLIANCE |
| Credits mistaken for currency | The units have different meanings | State clearly that they are credits and do not use DeepSeek model prices to explain bdy's cost numbers | README, DIFFERENCES |
| A mistyped command during troubleshooting triggers collection | Unknown arguments once fell through to the `all` branch | Add a read-only `status`, and make unknown arguments error out directly with no implicit collection | `bin/cli.mjs` |

- WorkBuddy Code credits too low (36.20): Only the largest model call per turn was taken, missing retries and extra calls in the same turn; Sum `rawUsage.credit` across all calls; `bin/lib/transcript.mjs`

- WorkBuddy Code credits too high (724.32): `original_credit` of free quota is a pre-discount reference value, recorded as 0 on the official site; Record `original_credit` as 0, exclude from actual spend; `bin/lib/transcript.mjs`


## VII. Compliance, attribution and publishing

| Edge case | Cause | Solution | Location |
| --- | --- | --- | --- |
| Local sessions, files or credentials sent out | Privacy red line | Parsing and display all happen locally, the only outbound request is the read-only credit balance query, and the service listens only on loopback | SECURITY, COMPLIANCE |
| Token/Cookie written to disk or logs | Sensitive credentials must not be retained | Tokens are used only for the current query, never written to disk, logged or sent out | `live-credits.py`, `browser-cookie.mjs` |
| Reading or writing browser sites unrelated to the project | Out-of-bounds access | Match only workbuddy.cn domain Cookies, read-only and never written back | `browser-cookie.mjs` |
| Hidden persistence or masquerading as system components | Compliance red line | Register the scheduled task explicitly and print the reason on failure; `keepalive off` can remove it completely | `autostart.mjs`, COMPLIANCE |
| Modifying upstream source to evade copyright | Apache-2.0 attribution obligation | Keep `upstream/` byte-for-byte and place changes in the host layer, shims and build-time transforms | NOTICE, UPSTREAM |
| Whale girl and Tencent buddy mascots | The former comes from upstream Apache-2.0, the latter's copyright belongs to Tencent | Preserve the whale girl with its source noted and do not use buddy artwork | COMPLIANCE, NOTICE |
| Advertising-law superlatives and misleading promotion | Carrying over upstream wording would be misleading | Describe according to the true identity of WorkBuddy/WorkBuddy Code and do not copy upstream endorsement copy | README, COMPLIANCE |
| Third-party plugins with strongly copyleft licenses | Compliance risk | Review against the veto checklist before porting and port only if it passes | COMPLIANCE |
| Real session/credit snapshots enter the public repository | Release packages may be shared accidentally | `.gitignore` excludes real data under `app/data/`, runtime state files and directory configuration; check item by item before publishing | `.gitignore`, PUBLISHING |
| Unclear boundary between the portable package and the repository | The source should be small and the portable package complete | The repository carries source, the upstream snapshot, two runtimes and stubs; the portable package additionally carries the prebuilt bundle | README, PUBLISHING |
| Outdated semantics left in documents | Easy to become stale after multiple changes | Rewrite all ten documents as a whole and audit item by item against the code, then re-check in the release checklist | PUBLISHING document consistency |

## Non-commitments and known non-equivalences

The following are not "solved edge cases" but parts explicitly not provided or not guaranteed, and must not be described in documents or the interface as available:

1. System prompt prefixes and suffixes do not take effect; the setting has been removed.
2. `delta` is fixed to null and is not a server-side incremental source.
3. A manual forced refresh is a full scan and is not suitable for frequent clicking.
4. The bundled Python is a fixed-version standard library snapshot; upgrading Python minor versions requires re-checking the dependency closure.
5. Bottom alignment of the browser column and the timeline relies on JS writing a CSS variable and needs re-checking after card structure changes.
6. Scheduled task registration depends on Windows permissions and does not guarantee absolute persistence on any computer.
7. Old session directories moved before the skill was installed with no product trace cannot be recovered automatically.
8. Credits are not currency, and local totals exclude the cloud and other devices.
9. System file opening works only locally and is not available in a web deployment.
10. No support for macOS, Linux or pure browser deployment.

Conclusion: to judge whether a new situation is an edge case, first check whether it would make the interface display data that does not belong to the current account or machine, whether it would take local data off the machine, and whether it would prevent the package from starting on a computer without the runtimes installed. Only when all three checks pass should it be treated as an ordinary feature.
