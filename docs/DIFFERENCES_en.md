# Comparison: Original dsh-context and the Adapted bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

This document answers one question: relative to the original dsh-context, what exactly has this port changed, why, and where to re-check after changes. For project positioning see [PROJECT_en.md](./PROJECT_en.md), for runtime mechanisms see [OPERATIONS_en.md](./OPERATIONS_en.md), for upstream identity and licensing see [UPSTREAM_en.md](./UPSTREAM_en.md), for the causes of boundaries see [EDGE-CASES_en.md](./EDGE-CASES_en.md), and for the repository versus portable package boundary see [PUBLISHING_en.md](./PUBLISHING_en.md).

Review date: 2026-12-05. The comparison targets the `upstream/` source snapshot of the dsh-context project (including the controlled-update timeline interaction files), as well as the current bdy-context source and `dist/web` artifacts.

## 2026-12-05 Substantive change landmarks

This section records the 12.5 changes as actually implemented in the current portable package `bdy-context-v0.90.1.zip`, so each item can be rechecked against the code when comparing with upstream. The project version stays 0.90.1 and the skill package is 0.90.5.

| Change | Implementation in the package | Effect for the user |
| --- | --- | --- |
| CodeBuddy credit basis | `bin/lib/transcript.mjs` sums `providerData.rawUsage.credit` across every model call in a turn; `original_credit` of free quota is recorded as 0 per the official usage detail | A 21.9M-token session is corrected from 36.20 to 578.15 credits, matching plans-usage; WorkBuddy still reads `session_usage.credit_json` directly, so both products use the same basis |
| CodeBuddy last message | The same file recognizes the user text after the closing `system-reminder` tag and emits `lastUser` | Session cards show the last real question again |
| Update check | `bin/lib/update-check.mjs` reads the self-hosted source `cub3d-editor.cn/bdy-context/` first, falls back to GitHub releases/latest, retries on API timeout and degrades to the release page | Either source can reveal a new version; domestic access no longer depends on GitHub |
| Keepalive script encoding | `bin/lib/autostart.mjs` writes `keepalive.vbs` as UTF-16LE with BOM and decodes `schtasks` output as GBK to recognize access denied | Chinese paths no longer trigger 80070002 from WSH ANSI decoding; permission failures are readable |
| Console and permissions | All five `.bat` files use CRLF and `chcp 65001`, check administrator rights on launch and request elevation; `bin/lib/browser-cookie.mjs` adds `windowsHide` to child processes | No more garbled Chinese, clear reasons when task registration fails, and no repeated PowerShell popups |
| Process-name adaptation | `bin/lib/live-credits.py` scans `WorkBuddy-app.exe`, `WorkBuddy.exe` and `CodeBuddy CN` | Credits still come from the real API after the desktop process was renamed |
| Statistics question-mark alignment | `.lc-stat-q` in `upstream/client/styles/stats.css` moves down 1px | The question-mark circle is vertically centered with adjacent text (UI micro-adjustment, not listed in TIMELINE) |
| Detail cache | `collect --full` in `bin/cli.mjs` forces a rebuild of the detail cache | Fixed data can be reproduced immediately instead of being hidden by a stale cache |
| Distribution entries | Portable package and skill package `bdy-context-skill-bootstrap-v0.90.5.zip` ship as two attachments with two download entries | Both packages can be downloaded from the repo home, GitHub Pages and the official site |

In short: bdy-context preserves dsh-context's interface skeleton and class names, replacing the host, data source, cost semantics, system interactions and keep-alive chain entirely with Windows + WorkBuddy / CodeBuddy local implementations. The upstream source files remain unchanged on disk; the changes that actually take effect at runtime come from `app/`, `bin/`, `shims/` and build-time transforms.

## Comparison overview

| Module | Original dsh-context | Adapted bdy-context | Impact on users |
| --- | --- | --- | --- |
| Runtime form | Plugin inside the DSH client, loaded with the host | Local Node service plus an independent web shell | You must start with `open` or `serve`; a static server only shows an empty shell |
| Target environment | DeepSeek Harness client | WorkBuddy / CodeBuddy on Windows desktop | No support for macOS, Linux or pure browser deployment |
| Data source | Session projections, events, usage and attachments exposed by the DSH host | Local WorkBuddy / CodeBuddy JSONL plus the WorkBuddy local database | The first run collects local data, then incremental refreshes occur while the service runs |
| Session root directories | Host provides session location | Program follows the product config directory, configured workspace, session database cwd, local history memory and explicit configuration | No relying on AI to guess directories, no full-disk search; old locations are still scanned after configuration changes |
| Session attribution | Host provides session list and titles | Reads real titles and real cwd from transcripts; subagents are merged into the parent session | Subagents are not listed separately but are fully preserved in the timeline, statistics and fleet views |
| Page shell | Host provides session selection, theme, language and settings dialog | Self-built `native-shell`, SessionMenu, back/forward navigation and full-page settings | The interface looks close to the original, but the operation entry points are provided by this project's shell |
| Page entries | Context, fleet, trace and other entries provided by the host | Context, fleet, insights; the trace page is removed | No longer maintaining the obsolete trace entry |
| Data refresh | Driven by host events | `/api/dsh-context/live` first provides a lightweight `tier=base` index, details are filled in the background, and the page polls every 10 seconds | Faster first paint, details filled in progressively |
| Cost semantics | DeepSeek balance, model price estimation, currency symbols | WorkBuddy credits; balance via a read-only API, historical consumption via the local database | Output is credits, not currency; shows unavailable when the balance cannot be retrieved |
| Resource opening | Relies on host preview or link behavior | Directories to Explorer, text and code to Notepad, binary files to the system default program | Any extension can be opened, without the dead "Choose a program" dialog |
| Pagination | Upstream mainly uses virtual windows and host scrolling, without this project's numeric paginator | Events, file activity, browser categories and command execution all have numeric pagination on both sides, 50 items per page | Long lists can be viewed page by page, with a fixed scrolling viewport height |
| Card geometry | Upstream components' own height and scrolling strategy | `vh` fixed viewport, internal scrolling, same-row stretch, paginator pinned to the card bottom with 6px between list and paginator | No large blank space created for the paginator, and the list is not squeezed into a few rows |
| Time display | Upstream default format and wording | Timestamps localized by browser language; active duration uses unbounded `H:MM:SS`, excluding idle time over 30 minutes | Cross-day and very long sessions no longer show hard-to-read `94d` or `2271:29:15` |
| Token semantics | Upstream toolCalls slice | Split into two rows: toolResults and toolCalls | In agent-heavy sessions it is clearer how much is taken by results versus calls |
| Context stacking | Upstream category semantics | Five categories — system prompt, tools and subagents, conversation messages, connectors and MCP, and skills — scaled by the largest remainder method | The stacked bar total matches the window total, and the categories better fit the current host |
| Prompt injection | `promptPrefix` / `promptSuffix` injected into the DSH harness | WorkBuddy / CodeBuddy have no corresponding host interface, so the setting is removed | The related configuration does not appear and is not pretended to take effect |
| Keep-alive | Exists with the DSH host process | Windows scheduled task `bdy-context-keepalive` plus a hidden guard process | The service is not attached to the process tree of any terminal or AI session; registration failures only print the reason |
| Build method | Plugin source is essentially the runtime code | Vite aliases and transforms rewrite it into `dist/web` | Editing upstream source does not change the page; you must rebuild and sync the artifacts |
| Distribution form | Upstream plugin distribution package | Public repository plus Release portable package; the repository ships Node 22 and slim Python 3.14 runtimes, and the portable package additionally ships a prebuilt bundle | Daily use requires no separate installation of Node, npm, Python or `node_modules` |
| License attribution | Apache-2.0, Copyright 2025 bowenliang123 | Apache-2.0, Copyright 2026 yushichadao, upstream attribution and license preserved as-is | It is a ported derivative and does not imply upstream endorsement |

## Host layer differences

dsh-context relies on the DSH host to provide session selection, theme, language, settings dialog and navigation. bdy-context has none of these host capabilities, so it implements them in the shell layer:

| Capability | bdy implementation location | Notes |
| --- | --- | --- |
| Top brand bar | `app/main.jsx` and `app/shell.css` | WorkBuddy icon, product name, WorkBuddy / CodeBuddy subtitle |
| Three main entries | `app/main.jsx` | Switch between context, fleet and insights |
| Session menu | `app/main.jsx` | Maintains its own row height and positioning |
| Back/forward | `app/main.jsx` | Restores the navigation history originally provided by the host |
| Settings page | `app/main.jsx` | Independent full-page settings, not dsh's settings dialog |
| First-paint loading | `app/main.jsx` | Requests the lightweight index first, then fills in details, avoiding waiting for a full snapshot |

This layer is the key to "standalone operation". Without the local service the page can only show an empty shell; all data requests depend on `/api/dsh-context/*`.

## Data layer differences

The collector reads local JSONL from both tools, parses events, requests, tool calls, file operations and time intervals, then maps them to the upstream Timeline data format. Parent sessions and subagents use contiguous and non-overlapping seq spaces to avoid duplicate timeline anchors.

Details are lazily loaded per session. `shims/contentFace.js` maps local nodes into the historical event shapes expected upstream, so that the context browser can expand full text, tool parameters, tool results and request headers.

The parse cache lives at `~/.workbuddy/cache/bdy-context-analysis-v2`, appending tails by byte offset. Unchanged sessions hit the cache directly; only a manual forced refresh performs a full rescan, while the automatic path is incremental.

| Data item | Original dsh | Adapted bdy |
| --- | --- | --- |
| Session content | DSH host projection | WorkBuddy / CodeBuddy transcript |
| Session location | Given by the host | Unified discovery from five local sources, with historical root directories recorded in `.bdy-roots.json` |
| Request values | Host usage | Reconstructed transcript values and provider-reported values shown separately |
| Timeline | Host events | Mapped after parsing local JSONL |
| Incremental updates | Host event stream | Transcript changes trigger incremental refreshes |
| Detail loading | Given directly by the host | Lazily loaded per session |
| delta | Host incremental source | Always returns null so upstream falls back to local snapshot diffing |

The synchronous entry for root directory discovery is for the watcher, the asynchronous entry is for collection, and both share the normalization and deduplication in `bin/lib/transcript.mjs`. Do not write a copy in each place. Normal use requires no manual `collect` call inside an AI session: the first collection is triggered by `open`, and afterwards it is maintained by the service and keep-alive chain.

## Interface layer differences

The upstream interface skeleton is preserved: the statistics header, Token and duration statistics on the same row, `lc-cols-main` with the timeline on the left and the browser on the right, events and file activity below the fold, and command execution on its own row. Changes are concentrated in the following places:

| Location | Difference |
| --- | --- |
| Trace page | Removed entirely, with no entry remnants left in the bundle |
| Settings page | Changed to an independent full page, adding the WorkBuddy logo, upstream PluginConfigCard and in-house preference groups |
| File activity | Returned to the same belowFold row as upstream, no longer moved into the browser column |
| Calendar popover | Changed from a body portal to an inline panel anchored next to the trigger, avoiding scroll drift |
| Intermediate detail state | A build-time transform changes it to a clear loading prompt |
| Wording and tooltips | Time tooltips, time zone, sidebar preview wording and other overhead explanations rewritten according to local semantics |

Card geometry is a separate layer. Events, files, commands, programs and the browser each have a fixed viewport height, with the list scrolling internally; same-row cards use flex stretch for equal height, and the extra height is absorbed by the list viewport. The paginator is pinned to the card bottom with only 6px between the list bottom and the paginator. Bottom alignment of the browser column and the timeline still relies on the frontend reading the difference between their bottom values and writing it to a CSS variable, which must be re-checked when the card structure changes significantly.

## System interaction differences

bdy-context treats "opening a file or directory" as a local capability rather than a frontend preview capability:

| Target | Handling |
| --- | --- |
| Directory | `explorer.exe` opens an Explorer window, without hidden-window parameters |
| Text and code files | Opened with `notepad.exe`, including `.md` and other files that may have no associated program |
| Unassociated extension | The first 8KB is sniffed; plain text goes to Notepad and binary files to the system default program |
| Media such as images and audio | Given to the system default program |
| Non-existent path | Returns an explicit failure, no silent jump |
| Attachment address | Single-layer `searchParams` decoding to avoid truncation of paths containing `&`, `%` and `+` |

This layer is a local host capability that dsh-context does not have. It is implemented in `/api/dsh-context/open` in `bin/cli.mjs` and `hostBridge.openResource` in `app/main.jsx`.

## Keep-alive and process differences

dsh-context follows the host process. bdy-context uses the Windows scheduled task `bdy-context-keepalive` for keep-alive: triggered at login, launching the guard process hidden via `wscript`, checking the service every minute, automatically restarting it after a force-kill or crash, with code-version self-healing and a single-instance lock. The old Startup folder startup entry is automatically retired to avoid duplicate guards.

`stop` only stops the current service and keeps the scheduled task; only `keepalive off` fully shuts it down. Scheduled task registration depends on the current user's permissions; when registration fails the CLI prints the reason and the dashboard can still be opened manually. Corporate policies disabling `schtasks.exe` or `wscript.exe`, a disabled Task Scheduler service, the user not being logged in, or security software blocking it will all disable keep-alive; this project does not promise absolute persistence on any computer.

## Build and publishing differences

The upstream source snapshot is placed in `upstream/` and is not edited directly. Adaptation changes are placed in the host layer, shims, CLI and build-time transforms:

| Path | Edited directly? | Purpose |
| --- | --- | --- |
| `upstream/` | Controlled-update exceptions only | Composed of the dsh-context project source snapshot; 7 timeline interaction files are later controlled updates; the rest are preserved byte-for-byte for verification and upgrade comparison |
| `app/` | Yes | Shell, data injection, in-page route responses, theme variables |
| `shims/` | Yes | Minimal substitutes for private packages and data-shape mappings |
| `bin/` | Yes | Collector, CLI, guard, system opening, scheduled task |
| `vite.config.mjs` | Yes | Aliases and build-time transforms |
| `dist/web/` | Generated by build | The artifacts actually loaded by the page; `index.html` is version-controlled and assets ship with the portable package |
| `adapters/` and `SKILL.md` | With care | Plugin info and skill descriptions are not adjusted with ordinary UI changes |
| `app/data/` | Not version-controlled | Holds only local snapshots; the repository and portable Release must not contain real sessions |

The current snapshot has 217 upstream source files (including the controlled-update timeline interaction files). Before upgrading upstream, record the tree hash as described in [PUBLISHING_en.md](./PUBLISHING_en.md), then recompute it after the upgrade and update the authoritative value there.

## Known non-equivalences

1. System prompt prefixes and suffixes do not take effect. The setting has been removed from all 8 languages, build-time transforms clean up the corresponding keys, and upstream source files are unchanged.
2. `delta` is fixed to null, in order to fall back to local snapshot diffing, not server-side incremental data.
3. A manual forced refresh performs a full scan and is not suitable for frequent clicking; the automatic path is the incremental one.
4. Build-time transforms rely on string or regex matching; when upgrading upstream, check the hit statistics in the build output, and any required item that fails to match causes an error and aborts the build.
5. Bottom alignment of the browser column and the timeline relies on JS writing a CSS variable, which needs re-checking after card structure changes.
6. Lazy detail loading has an intermediate state; the page now uses a build-time transform to turn it into a clear prompt.
7. Scheduled task registration depends on Windows permissions; failure does not affect manual opening but does not guarantee persistence.
8. The repository ships bundled Node and slim Python runtimes but not `dist/web/assets/` or `app/data/` snapshots; only the portable package ships the prebuilt bundle.
9. Old session directories that were moved before the skill was installed and left no product trace cannot be recovered automatically and require explicit user configuration.
10. Credits are not currency, and DeepSeek model prices cannot be used to explain bdy's cost numbers.
11. System opening works only locally; it is not claimed that a web deployment can open local paths.

## Re-check checklist when upgrading upstream

1. Back up and record the `upstream/` tree hash.
2. After building, confirm the three main entries, the settings page and that the trace page has been removed.
3. Confirm that the five paginators for events, files, commands, programs and the browser exist, with 50 items per page, paginators pinned to the bottom and lists scrolling internally.
4. Confirm that timestamp localization, active duration format, tooltips and sidebar preview wording have not been overridden by upstream.
5. Confirm the opening behavior for directories, Markdown, unassociated extensions, media files and non-existent paths.
6. Confirm that the five categories of session root directory sources still take effect and historical root directories continue to be scanned.
7. Confirm that scheduled task status and code-version self-healing still work.
8. Update [NOTICE_en.md](../NOTICE_en.md), [UPSTREAM_en.md](./UPSTREAM_en.md), this document and the hash record, then publish the portable package.

Conclusion: this branch is not "dsh-context with a different data source" but "a Windows local dashboard borrowing upstream interface assets". To judge whether a change is in the wrong place, check three things: whether it writes back to `upstream/`, whether it touches plugin descriptions, and whether it brings local data into the repository. Only if all three are no is the change in the correct layer.
