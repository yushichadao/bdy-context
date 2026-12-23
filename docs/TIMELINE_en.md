# Update Log
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Arranged by date from newest to oldest. One table per date, with the type cells merged and the rest listed row by row by action. Types are merged into six categories: Added (including new capabilities and deliverables), Removed, Optimized (including improvements, refactoring and localization), Fixed, Security (including compliance boundaries) and Documentation. Repository migrations, renames, forks, backups and repository-setting rebuilds are not listed, nor are repeated packaging, minor interface tweaks, environment tinkering or temporary scripts. For current capabilities see [README](../README_en.md), for design differences from upstream see [DIFFERENCES](./DIFFERENCES_en.md), and for boundaries and known limitations see [EDGE-CASES](./EDGE-CASES_en.md).


## 2026-12-23

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="2">Optimized</td><td>Sync the project version with upstream v0.99.0 and the skill package to 0.99.0; use WorkBuddy Code as the public name while keeping fixed technical keys such as folders, process names, env vars and log paths compatible</td><td>Matches the upstream 5.1.0 client branding without breaking existing sessions or collection paths</td></tr>
<tr><td>Update eight-language UI, docs, landing pages, Wiki and release notes to the new name and version, and regenerate both package hashes</td><td>Both download entries and installer checksums agree</td></tr>
<tr><td>Fixed</td><td>Add an incrementing sequence to writeAtomic temp names so concurrent detail writes never share one temp file</td><td>Removes the rename ENOENT race on duplicate detail items so the main snapshot no longer aborts</td></tr>
</table>

## 2026-12-05

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="2">Optimized</td><td>Make the WorkBuddy Code context window adaptive to the actual model of each session: read model window sizes from IDE logs and aggregate the latest native usage by session</td><td>Feature parity with WorkBuddy; the limit follows the session model</td></tr>
<tr><td>Rebuild the corrected 0.90.1 packages with matching hashes and bump the skill code to 0.90.6</td><td>The project version stays at 0.90.1 with upstream while the internal skill version matches the deliverable</td></tr>
<tr><td rowspan="14">Fixed</td><td>Restore the upstream settings state initialization, removing the <code>state is not defined</code> error on first launch in 0.90.0/0.90.1</td><td>The settings page and front end work again</td></tr>
<tr><td>Hide the Cookie decryption child process window so PowerShell no longer pops up repeatedly</td><td>Background refresh and guard restarts no longer disturb the desktop</td></tr>
<tr><td>Read only the newest native usage record per session so embedded old usage text is not mistaken for the current value</td><td>Context usage matches the original WorkBuddy Code figures</td></tr>
<tr><td>Cover the renamed WorkBuddy desktop process (<code>WorkBuddy-app.exe</code>) plus older WorkBuddy and CodeBuddy CN process names in the credential scan</td><td>Credits come from the real billing API again instead of showing only local consumption</td></tr>
<tr><td>Retry the GitHub API once and fall back to the releases/latest page instead of reporting offline on a transient timeout</td><td>Brief network hiccups no longer show a false offline error; real offline and unpublished states still report honestly</td></tr>
<tr><td>Add the self-hosted update source: read the version from the official download page first and fall back to GitHub when the server is unreachable</td><td>Either source can surface a new release, and domestic checks no longer depend on GitHub</td></tr>
<tr><td>Set a UTF-8 console code page and CRLF line endings for all five .bat files so Chinese output is readable; detect administrator rights at startup and request elevation, with the requirement documented</td><td>Scheduled-task failures show readable reasons and clear guidance when rights are missing</td></tr>
<tr><td>Write the keepalive launcher as UTF-16LE with a BOM so WSH no longer decodes Chinese paths as ANSI, avoiding error 80070002 when node.exe cannot be found</td><td>Scheduled tasks start the guard correctly even under Chinese directory names</td></tr>
<tr><td>Sum every model call in a turn from WorkBuddy Code rawUsage.credit instead of only the largest call per step; free-quota original_credit stays 0 as in the official usage detail</td><td>A 21.9M-token session is corrected from 36.20 to 578.15 credits, matching WorkBuddy Code plans-usage</td></tr>
<tr><td>Recognize WorkBuddy Code user prompts written after a system-reminder closing tag instead of only user_query tags, restoring the last-message preview and user-message attribution</td><td>WorkBuddy Code session cards show the last real question again</td></tr>
<tr><td>Pair each spawn with one child session by first-request time and share the mapping with task owners, parent-child links and statuses</td><td>No more "unassigned" owners, pseudo links or 11/11 stuck in progress</td></tr>
<tr><td>Count and render only visible items on empty filtered panels, with an 8-second fallback for pending state</td><td>No more "Loading fleet details..." on an empty panel or contradictory 0/11 counters</td></tr>
<tr><td>Show parent and child titles in the top session button while viewing a child session, with a "Return to parent..." shortcut</td><td>Current context is clear and one click returns to the parent</td></tr>
<tr><td>Remove remaining upstream brand strings in eight languages, merge the duplicate "Open in system" action into "Open session", and shrink fleet cards to content</td><td>bdy wording is consistent and empty space is gone</td></tr>
<tr><td>Documentation</td><td>Add the 2026-12-05 fixes and release info, and align the Release notes and both landing pages</td><td>The update log matches what was actually shipped</td></tr>
</table>

## 2026-12-04

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td>Added</td><td>Controlled sync with upstream 0.90.1: the Session panel Context card can be shown or hidden, folding animates, and collapsed command rows show their descriptions</td><td>Session panel behavior matches upstream 0.90.1 with the original new setting kept</td></tr>
<tr><td>Optimized</td><td>Unify the version at 0.90.1 across build macros, eight-language docs and release packages</td><td>The local version stays in step with upstream</td></tr>
<tr><td rowspan="2">Fixed</td><td>Anchor the Last-7-Days chart to the host day key, avoiding a missing day when the browser date lags the host</td><td>Date axis and stats agree on remote or containerized hosts</td></tr>
<tr><td>Stop the sidebar file activity and context event lists from snapping back while scrolling up</td><td>Scroll position stays stable in narrow panels</td></tr>
<tr><td>Documentation</td><td>Sync eight-language README, Wiki, update log and both landing pages to 0.90.1</td><td>All entry points show the same version and download links</td></tr>
</table>

## 2026-12-01

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="2">Added</td><td>Controlled sync with upstream 0.90.0, bringing in the foldable context section, subagent count, step milestone flags and the single whole-row Delta button</td><td>Session panel behavior matches upstream 0.90.0 while host-only adaptations stay minimal</td></tr>
<tr><td>Read WorkBuddy Code's native context-usage rows, including the skills token share, for real occupancy and the five-bucket split</td><td>WorkBuddy Code sessions show their own recorded usage and skills share instead of a text-length estimate</td></tr>
<tr><td>Optimized</td><td>Unify the version at 0.90.0 across build macros, documentation and release packages</td><td>The local version stays in step with upstream</td></tr>
<tr><td>Fixed</td><td>Replace outdated wording about WorkBuddy Code skill support in update tips and edge-case docs with the current "both hosts can update the skill" wording</td><td>Public wording matches what both products actually support</td></tr>
</table>

## 2026-11-30

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="2">Added</td><td>Controlled sync with upstream 0.89.0: bring in the session context component, step series, and timeline throughput and cache-hit metrics</td><td>Capabilities match upstream while local credits and wording adaptations are preserved</td></tr>
<tr><td>Unify the version at 0.89.0 across build macros, documentation and release packages</td><td>No more mismatch between the local version and upstream</td></tr>
<tr><td rowspan="2">Optimized</td><td>Converge on the upstream interface: remove the context summary card added only in this fork and keep only necessary host adaptation</td><td>The interface matches upstream 0.89.0 without extra redesign</td></tr>
<tr><td>Replace the old GitHub Pages home page with the new download site, and point the repository Website, READMEs, Wiki, issue template and release notes to cub3d-editor.cn/bdy-context/</td><td>GitHub and the official site now look the same, and every entry leads to the same new site</td></tr>
</table>

## 2026-11-29

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="4">Added</td><td>Created the Wiki home page and initialized <code>.wiki.git</code>, pushed 8 pages</td><td>Home, Quick Start, Features, Credits and Tokens, FAQ, Security and Privacy, Development and Links are all complete</td></tr>
<tr><td>Added the CodeQL workflow and analysis configuration</td><td>Code scanning changed from Needs setup to configured, running on push, PR and every Monday</td></tr>
<tr><td>Remade the demo video at 1920×1080 with an 11-chapter auto tour, Chinese subtitles and VP9 encoding</td><td>552 frames, 46 seconds, fully covering overview, Token, current context, timeline, browser, events, file commands, fleet, insights, settings and back to overview</td></tr>
<tr><td>Add <code>LICENSE_zh.md</code>, a full Simplified Chinese translation of Apache 2.0 with an explicit English-prevails disclaimer</td><td>Chinese readers can read the license while the English text remains authoritative</td></tr>
<tr><td rowspan="3">Optimized</td><td>Unified the demo link to point to the official site's <code>#demo</code>, no longer hardcoding version numbers in the text</td><td>One consistent entry point, version updates with releases</td></tr>
<tr><td>Completed 11 documents × 8 languages, 88 in total; Chinese main files have no suffix, foreign languages add a language suffix</td><td>All documents can switch languages; code, paths, commands and codenames are not translated</td></tr>
<tr><td>Translate the development notes, changelog and 8 Wiki pages into seven languages (70 files)</td><td>Every documentation page in the repository now supports eight languages</td></tr>
<tr><td>Fixed</td><td>Triaged 12 CodeQL alerts by context: 10 from the bundled standard library, 2 in project code for SHA-1 cache validation and <code>JSON.parse</code> local media path decoding</td><td>Open alerts down to zero, reasons written to SECURITY.md, source unchanged to maintain sameness</td></tr>
<tr><td rowspan="2">Security</td><td>Excluded <code>bin/runtime/python/</code>, <code>upstream/</code>, <code>dist/</code> and <code>node_modules/</code> from the analysis scope</td><td>Bundled CPython and the upstream snapshot no longer produce false positives</td></tr>
<tr><td>Add the original author's copyright line to the appendix of the root <code>LICENSE</code> and <code>LICENSE_zh.md</code>, and update the publishing checklist in all eight languages</td><td>Attribution is complete and the license files match the release checks</td></tr>
<tr><td rowspan="2">Documentation</td><td>Added this update log and included it in the README navigation</td><td>GitHub visitors can enter from the home page</td></tr>
<tr><td>Add navigation to the new docs and the license disclaimer to every README translation</td><td>Each language's homepage links to the new docs and the license translation</td></tr>
</table>

## 2026-11-28

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="2">Added</td><td>Added the update-notification chain: server checks releases/latest, 1-hour cache, manual update path on failure</td><td>The plugin info card shows update status, badge and link agree, no more fake version numbers</td></tr>
<tr><td>Added archived-session detection: read archived sessions read-only, count across all archives</td><td>All 6 archived sessions are listed under "show archived only", no longer missed by the default time window</td></tr>
<tr><td>Removed</td><td>Removed duplicate paragraphs across the ten documents, consolidating repeated content into a single source</td><td>Total document line count dropped, all links resolve</td></tr>
<tr><td rowspan="5">Optimized</td><td>Ported only 7 timeline zoom files from upstream 0.88.0, merging only two lines of text</td><td>Gained zoom capability without breaking local credits and text modifications</td></tr>
<tr><td>Unified the version standard: <code>package.json</code> as the single source, with build macros and server fallback both derived from it</td><td>Documents switched to dynamic badges, no more manual copying of version numbers</td></tr>
<tr><td>Loosened the balance scan budget, made the timeout parameter actually take effect, and prioritized tokens by account</td><td>Cross-machine failures are no longer a generic timeout</td></tr>
<tr><td>Changed snapshot identity from machine id to account key, reused only for the same account</td><td>Works across machines with the same account, no mixing between different accounts on the same machine</td></tr>
<tr><td>Set the product name to "Context Dashboard"; the codename <code>bdy-context</code> is not translated in eight languages</td><td>The interface shows the corresponding translated name by language, and the plugin info card shows "Context Dashboard (bdy-context v…)"</td></tr>
<tr><td rowspan="4">Fixed</td><td>Fixed all 401s when retrieving balance across machines: the real client's <code>X-User-Id</code> comes from <code>/console/accounts</code>'s <code>account.uid</code>, not the JWT's <code>sub</code></td><td>Resolve the account uid first, then request, falling back to JWT only on failure; works across machines with the same account</td></tr>
<tr><td>Fixed refresh failure zeroing the balance: an invalid snapshot no longer overwrites valid data, <code>failureReason</code> is preserved</td><td>On fetch failure the last successful local snapshot is still shown, marked as not real-time</td></tr>
<tr><td>Fixed the wording that described every fetch failure as "not logged in"</td><td>Changed to "account balance temporarily unavailable", with the reason truthfully from <code>failureReason</code></td></tr>
<tr><td>Corrected the Token footer standard: "estimated" is a local heuristic, "actual" is the usage already written to disk by the local session</td><td>Rewritten consistently in eight languages, with a build-time assertion added</td></tr>
<tr><td>Security</td><td>Upgraded Vite and esbuild to fix 11 dependency advisories, rebuilt the portable package</td><td>Open dependency advisories down to zero</td></tr>
<tr><td>Documentation</td><td>Rewrote and deduplicated all ten documents, unifying their structure</td><td>All links resolve</td></tr>
</table>

## 2026-11-27

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="3">Added</td><td>Added the read-only <code>status</code> command, which exits with an error on unknown arguments</td><td>Checking service, port, pid, keep-alive and snapshot status does not trigger collection</td></tr>
<tr><td>Added build-time transform hit statistics and a required list</td><td>The build aborts if any rewrite fails to match</td></tr>
<tr><td>Added guard version-fingerprint self-healing</td><td>After a code update the daemon rebuilds the service itself, no manual restart in the session needed</td></tr>
<tr><td>Removed</td><td>Removed the dependency on the original host's right sidebar</td><td>Files and directories are now opened by system programs, the wording changed to "open in system", no dead buttons left</td></tr>
<tr><td rowspan="5">Optimized</td><td>Made session directories follow the product's own configuration and session-store records, and remember historical locations before config changes</td><td>No more guessing scan directories</td></tr>
<tr><td>Changed keep-alive to a project-bundled resident daemon and startup item</td><td>Cleans up the launcher itself after the skill is deleted</td></tr>
<tr><td>Tightened list viewport and pager geometry</td><td>50 items per page, pager pinned to the card bottom, list keeps a large viewport with internal scrolling</td></tr>
<tr><td>Sorted the list by time descending, show real time on hover, changed relative time to an active-duration standard</td><td>Long idle gaps are no longer counted as execution time</td></tr>
<tr><td>Made timestamps follow BCP47 locale formats based on the interface language</td><td>Chinese, English, Japanese, German and others each follow local conventions, the relative stopwatch is unaffected</td></tr>
<tr><td rowspan="6">Fixed</td><td>Fixed settings-page dropdown overlay being covered by the next row's button</td><td>Raised the ancestor stacking context, not just the overlay</td></tr>
<tr><td>Fixed background commands always being 0</td><td>Parsed <code>run_in_background</code> and passed it through collection and projection layers, so the real 283 background commands can be shown</td></tr>
<tr><td>Fixed files not responding to clicks</td><td>Non-JSON responses are no longer silently swallowed, an explicit message is shown instead</td></tr>
<tr><td>Fixed folder windows not opening</td><td>Removed <code>windowsHide</code> from explorer, folders are now shown normally in File Explorer</td></tr>
<tr><td>Fixed paths containing <code>&amp;</code>, <code>%</code> and <code>+</code> not opening</td><td>Query parameters are decoded only once, no longer truncating filenames</td></tr>
<tr><td>Fixed <code>.md</code> and other unassociated extensions not opening</td><td>Sniff by content, plain text to Notepad, directories and binaries to system programs</td></tr>
<tr><td>Documentation</td><td>Rewrote the ten release documents against the current code, unifying the AI entry instructions into one fixed command</td><td>Avoids the AI misspelling the command or misunderstanding the keep-alive mechanism</td></tr>
</table>

## 2026-11-26

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="5">Added</td><td>Bundled Node 22 and a slim Python 3.14 in the portable package, including the standard library, dependency DLLs and license files</td><td>Target machines need no separate runtime installation</td></tr>
<tr><td>Split refresh into a real-time authoritative layer, a historical analysis layer and a balance baseline layer</td><td>Automatic refresh is fast and accurate, manual refresh handles calibration</td></tr>
<tr><td>Added byte-level incremental parsing: cache by file fingerprint and byte offset, process only new complete lines</td><td>Unchanged sessions have zero reads/writes, refresh time no longer grows linearly with session length</td></tr>
<tr><td>Added same-person credit verification: account key and last digits, merge display only when accounts match</td><td>Multiple accounts on one machine or one account on multiple machines never mix balances</td></tr>
<tr><td>Added <code>docs/EDGE-CASES.md</code> summarizing seven categories of boundary cases and ten known non-equivalences</td><td>Boundaries have a single authoritative document</td></tr>
<tr><td>Removed</td><td>Removed real local data, development leftovers and absolute-path metadata from the public package</td><td>The public copy contains no personal sessions or local paths</td></tr>
<tr><td rowspan="3">Optimized</td><td>Cleaned up old build artifacts, keeping only the entry-reachable closure</td><td>Assets directory dropped from 275 files to 31</td></tr>
<tr><td>Changed the total budget on slow machines to two independent budgets for scanning and requests</td><td>No more silent exits because scanning used up the request budget</td></tr>
<tr><td>Changed keep-alive to a resident Node daemon with a login startup item</td><td>Automatically restarts the service on failure and uninstalls itself when the skill is deleted</td></tr>
<tr><td rowspan="4">Fixed</td><td>Fixed scrolling up being repeatedly pulled back to the bottom</td><td>Disabled browser scroll anchoring and limited list compensation to data refreshes</td></tr>
<tr><td>Fixed 401 being misreported as "API timeout"</td><td>Failure reasons now carry status codes and non-sensitive assertions back across processes in structured form</td></tr>
<tr><td>Corrected the true root cause of 401: the gateway identifies the desktop client by User-Agent</td><td>No more pre-filtering credentials by aud/app_type; with the correct headers the real balance is retrieved</td></tr>
<tr><td>Fixed account last digits disappearing on cache hit and status misreported as inconsistent</td><td>The snapshot branch now passes the last digits along</td></tr>
<tr><td rowspan="2">Security</td><td>Added a credential auto-read switch and documented data boundaries in COMPLIANCE.md</td><td>One click disables automatic reading of process memory and browser cookies</td></tr>
<tr><td>Cleaned local paths, personal sessions and absolute-location metadata from the public copy</td><td>The deliverable carries no developer machine information</td></tr>
</table>

## 2026-11-25

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="6">Added</td><td>Added a unified pager to commands, events and files, 50 items per page</td><td>Long lists can be paged, short pages produce no blank space</td></tr>
<tr><td>Added background incremental collection and resumable transfer</td><td>The dashboard listens on the port first, then collects in the background, so the page no longer waits a long time</td></tr>
<tr><td>Added avatar and media attachment reading: image thumbnails, video attachment cards and local media routes</td><td>Output content in sessions can be previewed directly</td></tr>
<tr><td>Added product filtering: both, WorkBuddy only, WorkBuddy Code only</td><td>Product determined by the session's real storage location, not guessed from the working directory</td></tr>
<tr><td>Added collection progress at the top and restored the refresh button when idle</td><td>Users can tell whether it is refreshing or already synced</td></tr>
<tr><td>Added command syntax highlighting and corrected command return values and model names</td><td>Expanding a command shows real output, exit code and duration, no more "unknown"</td></tr>
<tr><td rowspan="2">Optimized</td><td>Generated a local loading page to eliminate first-screen blank flashing</td><td>Shows progress while loading, removed automatically after mounting</td></tr>
<tr><td>Layered session data: details load on demand, a lightweight index serves first-screen polling</td><td>First-screen size dropped significantly; missing details trigger a retry or fall back to the source of truth</td></tr>
<tr><td rowspan="4">Fixed</td><td>Fixed the first frame triggering the global error boundary because of missing projection fields, turning the whole page into a "retry" card</td><td>Filled in safe empty values before injection, without changing upstream or the index structure</td></tr>
<tr><td>Fixed tool-definition expansion showing "full content not found in logs"</td><td>Tool headers and the system body use different seq values, no longer overwriting each other</td></tr>
<tr><td>Fixed the session dropdown showing "no time"</td><td>Removed the out-of-range timestamp sentinel, the frontend also rejects invalid Date</td></tr>
<tr><td>Fixed collection hanging and permanently stopping dashboard updates</td><td>Added timeouts to network requests and stage progress plus a watchdog to collection</td></tr>
</table>

## 2026-11-24

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="3">Added</td><td>Added a two-level <code>base-index.json</code> index and a lightweight <code>/live</code> layer</td><td>First screen reads basic data, deeper layers fill in later, the source repository carries no local data</td></tr>
<tr><td>Included cloud session metadata (no longer written by default in later versions)</td><td>No longer shown as empty when cloud records exist</td></tr>
<tr><td>Corrected the real segmentation and statistics standard of the time bar</td><td>The horizontal axis and tooltips use the same cumulative timeline</td></tr>
<tr><td>Removed</td><td>No longer overwrite the account balance with local increments</td><td>Balance comes only from the API snapshot, avoiding estimation distortion</td></tr>
<tr><td rowspan="4">Optimized</td><td>Followed upstream to the current mainline and verified every build-time anchor</td><td>All 42 anchors survived, product modifications were not interrupted</td></tr>
<tr><td>Normalized wide and narrow screen layouts: horizontal arrangement on narrow screens, fixed scroll window, unified card spacing</td><td>No more horizontal overflow or large blank areas inside cards</td></tr>
<tr><td>Ported upstream style-only fixes one by one, without touching logic refactors</td><td>Stay visually close to upstream without breaking existing modifications</td></tr>
<tr><td>Split one refresh into three data types with different costs, changed historical parsing to byte-level incrementality</td><td>Automatic and manual refresh no longer duplicate responsibilities</td></tr>
<tr><td rowspan="2">Fixed</td><td>Fixed the tree chart treating cumulative context as a single node and adding it repeatedly</td><td>One node per request, statistics consistent with the interface</td></tr>
<tr><td>Fixed the timing card's "other overhead" being too high a proportion</td><td>Timed by real tool pairing, the proportion dropped</td></tr>
</table>

## 2026-11-23

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="2">Added</td><td>Defined the portable package form: bundled Node, empty data stubs and three batch entry points</td><td>Works after extraction, no environment installation needed by the user</td></tr>
<tr><td>Completed skill publishing metadata, icon and version description</td><td>Can be installed as a WorkBuddy / WorkBuddy Code skill</td></tr>
<tr><td rowspan="2">Removed</td><td>Removed the timezone setting added by the adaptation layer</td><td>The original has no such feature, changed to always use the local timezone</td></tr>
<tr><td>Stopped plugin research and deleted the related research directories and candidate lists</td><td>Going forward, only this dashboard is refined</td></tr>
<tr><td rowspan="2">Optimized</td><td>Overrode the theme scrollbar</td><td>No more thick bright system scrollbars in the dark theme</td></tr>
<tr><td>Completed the eight-language adaptation-layer dictionaries</td><td>Settings, labels, collection stages and attribution all follow the language switch</td></tr>
<tr><td rowspan="3">Fixed</td><td>Fixed illegal timezone values crashing the whole page, timezone switching not working and empty sessions being miscounted</td><td>Allowlist, broadcast refresh and skipping zero-event files</td></tr>
<tr><td>Fixed subagent messages showing only one hardcoded piece of text</td><td>Parse real messages by the original semantics, 42 of 64 sub-sessions show the full content</td></tr>
<tr><td>Fixed the three entry toggles being savable but ineffective</td><td>Synchronized visibility in the host layer, automatically returns to a visible page after hiding</td></tr>
<tr><td rowspan="3">Security</td><td>Added the credential auto-read switch</td><td>Zero automatic credential access when disabled</td></tr>
<tr><td>Added COMPLIANCE.md to clarify feature red lines, data boundaries, credential paths and the veto list</td><td>Any future modification must first pass the compliance gate</td></tr>
<tr><td>Removed extreme words like "best" and "⭐" from the plugin info card, keeping upstream attribution and the original icon</td><td>As a WorkBuddy / WorkBuddy Code skill, it no longer carries DSH promotional slogans</td></tr>
</table>

## 2026-11-22

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="5">Added</td><td>Connected the real credits API, retrieving the current account's balance from the local desktop login state</td><td>Balance comes from the official read-only API, no longer a hardcoded snapshot</td></tr>
<tr><td>Rebuilt the context browser according to the upstream contract</td><td>System prompt and tool definitions show real text, expandable for checking</td></tr>
<tr><td>Redid the settings page following the original structure</td><td>Uses the upstream plugin info card, debug content moved off the first screen</td></tr>
<tr><td>Unified the credential chain and honest degradation</td><td>When no credential is available, shows balance unavailable and local cumulative usage</td></tr>
<tr><td>Added unified paging and session menus to commands, events and files</td><td>All long lists have pager controls</td></tr>
<tr><td>Removed</td><td>Removed the hardcoded balance snapshot and debug settings</td><td>Degrades honestly on fetch failure, no fabricated balance</td></tr>
<tr><td>Optimized</td><td>Changed the overall cost semantics to credits semantics</td><td>Interface, statistics and events are all expressed in credits, no more fiat prices</td></tr>
<tr><td rowspan="3">Fixed</td><td>Fixed the tree chart's "over a thousand remaining items", the timing card's excessive other overhead and double percent signs on cache hits</td><td>Statistics consistent with the upstream standard</td></tr>
<tr><td>Fixed date-range switching not responding</td><td>Preset strings and custom dates both handled by the upstream window semantics</td></tr>
<tr><td>Fixed the session dropdown drifting automatically</td><td>Selection state changed from array index to session id</td></tr>
</table>

## 2026-11-21

<table>
<tr><th>Type</th><th>Action</th><th>Result</th></tr>
<tr><td rowspan="3">Added</td><td>Added a zero-dependency Node command and skill entry</td><td>Can read both hosts' session records locally</td></tr>
<tr><td>Preserved the upstream license text and added attribution notes</td><td>Apache-2.0 obligations and adaptation notice complete</td></tr>
<tr><td>Added one-click open, stop and health check</td><td>The local browser can open the dashboard directly</td></tr>
<tr><td>Removed</td><td>Abandoned the self-drawn single-file dashboard approach</td><td>Changed to keeping upstream interface files verbatim and adapting data through the host layer</td></tr>
<tr><td rowspan="2">Optimized</td><td>Restored upstream defaults for animations and scrollbars</td><td>Interaction behavior consistent with the original</td></tr>
<tr><td>Converted from a dsh-context plugin to a WorkBuddy / WorkBuddy Code local context dashboard</td><td>Kept the upstream interface skeleton, replaced the host, data source, cost semantics and system interactions</td></tr>
<tr><td rowspan="3">Fixed</td><td>Fixed abnormal session titles, all subagents merged, lost backslash paths and truncated request counts</td><td>Default range expanded to 365 days and 600 sessions, titles and paths normal</td></tr>
<tr><td>Fixed model switches all showing question marks, an empty events panel and all-zero statistics cards</td><td>Restored injections, switches, durations and tool statistics from the raw records</td></tr>
<tr><td>Fixed blank step details and the trend chart mode not switching back</td><td>Corrected the seq contract and the default overview toggle</td></tr>
</table>
