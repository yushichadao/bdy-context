# Operations Manual

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

This document describes startup, keep-alive, shutdown, troubleshooting, collection, credit credentials and system-opening mechanisms according to the actual code, and is the single authoritative source for these topics. For product capabilities see [README_en.md](../README_en.md), for differences from the original version see [DIFFERENCES_en.md](./DIFFERENCES_en.md), and for the causes of boundaries see [EDGE-CASES_en.md](./EDGE-CASES_en.md).


## 2026-12-05 Change landmarks

- Update check: `bin/lib/update-check.mjs` first reads the version from the self-hosted download page `cub3d-editor.cn/bdy-context/`, then falls back to GitHub releases/latest when unreachable; API timeouts are retried before degrading to the release page. A failed check still offers a manual update path.
- Keepalive and permissions: all five `.bat` files use CRLF and `chcp 65001`, check administrator rights on launch and request elevation, reporting access denied clearly when refused; `bin/lib/autostart.mjs` writes `keepalive.vbs` as UTF-16LE with BOM and decodes `schtasks` output as GBK, so Chinese paths no longer raise 80070002; the Cookie decryption child process adds `windowsHide` and no longer pops up PowerShell repeatedly.
- Credits and sessions: CodeBuddy sessions sum actual spend from `rawUsage.credit` with free-quota `original_credit` recorded as 0; user messages recognize text after the closing `system-reminder` tag, restoring the last-message preview; `bin/lib/live-credits.py` scans `WorkBuddy-app.exe`, `WorkBuddy.exe` and `CodeBuddy CN`. Fixed data can be reproduced immediately with `collect --full` to force a detail-cache rebuild.

## Permissions

On Windows, all five `.bat` scripts require administrator rights because keepalive registers a scheduled task. Double-clicking checks the current privilege and requests elevation; confirm the UAC prompt. If declined, `install` and `keepalive on` report access denied, while the dashboard still opens manually through `open`. GBK output from `schtasks.exe` on Chinese Windows is decoded and normalized instead of appearing as mojibake.

## Startup

### One-click open

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

On Windows you can simply double-click `打开看板.bat`. `open` performs the following in order:

1. Delete `.bdy-stopped`, clearing the stop intent left by the previous `stop`.
2. Run one collection and build synchronously only when `app/data/live-index.json` or `dist/web/index.html` is missing; if prebuilt artifacts exist, do not rebuild.
3. Reuse check: the port in the state file matches, the recorded pid is alive, and `/ping` on that port returns `service==='bdy-context'`. If all three hold, open the browser and return.
4. Otherwise the system assigns a free port and launches `_serve-daemon` in detached mode with `stdio:'ignore'` and `unref()`.
5. Probe every 200ms for up to 8 seconds; on timeout, prompt to use `serve --port` instead to see the error.
6. Write `.bdy-server.json`, open the system default browser and ensure the guard exists.

The release package contains only stub data. The first open collects local sessions and credits; existing local snapshots are reused directly, and incremental refreshes are performed while the service runs as transcripts change.

### Command list

| Command | Behavior |
| --- | --- |
| `open` | One-step collection, starts the service in the background and opens the browser; the default command. |
| `serve --port 4178` | Foreground service, runs blocking; suitable for IDE preview and troubleshooting. |
| `status` | Read-only check of service, port, keep-alive, snapshot time and credit verification status; does not collect, build, start or write files. |
| `collect` | Collects data only; does not start the service or build. |
| `build` | Only rebuilds the frontend into `dist/web`. |
| `all` | Collection plus build, outputs the static entry path. |
| `stop` | Stops the background service, keeps the scheduled task. |
| `install --target both\|workbuddy\|codebuddy\|project` | Installs as a native skill. |
| `uninstall --target both` | Removes installed copies, commands, scheduled task and runtime state files. |
| `keepalive on\|off\|status` | Manages Windows scheduled-task keep-alive. |

Common parameters: `--days 365`, `--limit 600`, `--max-steps 400`, `--session ID`, `--project PATH`, `--port 4178`. Commands in the portable package all run with `bin/runtime/node.exe` and do not depend on the system PATH; the credit helper is executed by `bin/runtime/python/python.exe`.

Unknown commands no longer fall through to the `all` branch; instead, the valid command list is printed and the process exits with code 2. Collection occurs only when `all` or `collect` is explicitly run; prefer `status` when troubleshooting.

## Keep-alive

Windows keep-alive uses the scheduled task `bdy-context-keepalive`. The task is held by the Task Scheduler service, triggered at login, launching the guard process hidden via `wscript`, not attached to the process tree of a terminal or AI session. `install` registers the task; `keepalive on` re-registers it, runs it once immediately and retires the old "Startup" folder startup entry; `keepalive off` deletes the task and stops the service.

The guard process performs a check every 60 seconds: orphan detection, stop intent, ping health check, judgment of foreign port occupation, rebuilding the service when necessary and waiting 8 seconds for confirmation. It has a single-instance lock and uses a `codeVersion` fingerprint to detect on-disk code changes; the old service is rebuilt automatically in the next round with no manual restart needed.

If scheduled task registration fails, the CLI prints the reason. Common causes are insufficient permissions for the current user or organizational policies disabling `schtasks.exe` / `wscript.exe`. In that case the dashboard can still be opened manually with `open`, just without login auto-start. A disabled Task Scheduler service, the user not being logged in, or security software blocking it will likewise disable keep-alive; this project does not promise absolute persistence on any computer.

`keepalive status` outputs JSON with fields `scheduledTask`, `scheduledTaskName`, `autostart`, `autostartPath`, `guard`, `guardPid`, `service` and `port`. `bin/keepalive.vbs` is a startup wrapper generated at install time and is not part of the source. `stop` only stops the service and keeps the task; only `keepalive off` fully shuts down the persistent guard.

## Runtime state files

| File | Meaning and when it is written |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}`; written by `open` or after a daemon restart, deleted by `stop`. |
| `.bdy-stopped` | `stop` writes a timestamp and `open` deletes it; when the daemon reads it, it stays silent for that round. |
| `.bdy-guard.pid` | The guard writes its own pid and cleans it up on exit. |
| `.bdy-guard.log` | Appends records of successful and failed restarts and port occupation. |
| `.bdy-roots.json` | Historical root directories written during collection, capped at 400 entries; one-time `--roots` is not persisted. |
| `session-roots.txt` | Additional session directories explicitly added by the user, one per line, lines starting with `#` are comments; see `session-roots.example.txt` for the format. |

All these files are excluded by `.gitignore` and do not enter the public repository. `uninstall` cleans up service runtime state files but keeps the analysis cache outside the skill, `~/.workbuddy/cache/bdy-context-analysis-v2`, to avoid a full reparse after reinstallation.

## Data collection

The collector runs WorkBuddy JSONL and CodeBuddy sessions sequentially in the same process, writing results atomically to a temporary file and then renaming it. A single transcript parse failure is simply skipped and does not interrupt the overall collection.

Root directory discovery is consolidated in `bin/lib/transcript.mjs`, with five categories of sources sharing one set of normalization and deduplication: the product config directory, the workspace configured there, the session database cwd, local history memory and explicit user configuration. Environment variables take precedence over default directories; the session database is opened read-only with a limit on the number of cwds, adding only `.workbuddy/sessions`, `.codebuddy/sessions` and `.codebuddy/logs`, with no full-disk search. Each collection writes the automatically resolved root directories to `.bdy-roots.json`, so old locations are still scanned after configuration changes. The product does not record old cache directories; if the user changed the configuration before installing the skill and the product left no trace, the old directory cannot be recovered automatically. Explicit configuration goes in `session-roots.txt`, one directory per line, with `~` supported; `BDY_CONTEXT_ROOTS` and `--roots` are separated by `path.delimiter`. `open`, `serve`, `collect` and the background guard read the same set of root directories. Output files are located by the absolute paths in transcripts, with no output directory configuration.

The parse cache appends tails by session file byte offset, so unchanged sessions hit the cache directly. The service performs incremental collection based on dirty flags with 15-second throttling, and file watching has a 1.5-second debounce. The collection subprocess has a 180-second timeout and stage stall detection. The manual refresh button uses `--full` for a complete rescan, which is not suitable as a routine refresh method.

The page first fetches the lightweight `tier=base` index from `/live` to mount, then fills in details in the background. Regular polling happens every 10 seconds. When there is no local service, the page remains an empty shell and does not show fake data. Details are lazily loaded per session from `app/data/details/`; when switching to a session with many subagents, a clear loading prompt is shown before the details arrive.

## Stopping

`stop` performs the following in order:

1. Send SIGTERM to the guard using `.bdy-guard.pid`, then delete the pid file.
2. Send SIGTERM to the service using the pid in `.bdy-server.json`, then delete the state file.
3. Write `.bdy-stopped` so that any remaining guard stays silent until the next `open` clears it.
4. Output the port that was stopped.

`stop` does not delete the scheduled task, logs, cache or static files. Use `keepalive off` to fully shut down the persistent guard and `uninstall` to remove installed copies. `stop` kills processes only by pid and does not traverse the process tree.

## Opening in the system

Clicking a file or directory in the dashboard requests the local `/api/dsh-context/open`:

- Directories go to `explorer.exe`, without hidden-window parameters, otherwise the Explorer window would not be visible.
- Files whose first 8KB sniff as text go to `notepad.exe`, covering `.md`, `.ts`, `.jsx`, `.json`, `.css` and other files that may have no associated program.
- Binary or media files go to the system default program.
- A non-existent path returns an explicit failure, the frontend prompts the user, and no silent jump is performed.

Attachment addresses are decoded by `searchParams` only once, so paths containing `&`, `%` and `+` are restored correctly. This feature works only locally and is not available in a web deployment.

## Credit credentials

Credits are not currency. Historical consumption always comes from `session_usage.credit_json` in the local `workbuddy.db`, attributed to each request by `conversationRequestId`, without relying on login. The balance comes from `POST /billing/meter/get-user-resource-summary`, and the actual priority of `loadCredits()` is:

1. `WORKBUDDY_CREDITS_JSON`: supplies credit details directly, highest priority.
2. Desktop application live token: on Windows, the bundled Python runtime `bin/runtime/python/python.exe` executes `bin/lib/live-credits.py`, reading the current account's token from the memory of the running WorkBuddy process, used only for this query and never written to disk. The script resolves the real uid from `/console/accounts` for same-identity verification, prioritizes tokens by `/realms/copilot` + `aud=account`, and splits scanning and requests into two budgets. Only when the bundled runtime is missing does it fall back to the older `live-credits.exe`, which has no account identification and is treated as "unverified" by the interface.
3. Explicit credentials: `WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`, or `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`; enterprise accounts may add `WORKBUDDY_ENTERPRISE_ID`.
4. Saved real API snapshots, used only when the source is `api:` and `balanceKnown:true`, marked as not real-time.
5. Real local database consumption, with balance marked unavailable.
6. When there is no data at all, show unavailable.

Same-identity verification is by account rather than machine: accounts on both sides are converted to SHA-256 keys, keeping only the last four digits; if the keys differ, the balance and local consumption are not shown side by side. The same account on a different machine can reuse a real snapshot, different accounts on the same machine are refused reuse, and old snapshots without a key are always rejected. A failed refresh does not overwrite an existing real snapshot; only real API responses are written as real-time sources.

`WORKBUDDY_NO_AUTO_CREDENTIALS=1` disables both process-memory token and browser Cookie automatic reading. The API address can be overridden with `WORKBUDDY_ENDPOINT`. These two automatic credential paths are sensitive implementations requiring user awareness; for constraints and how to disable them see [SECURITY_en.md](../SECURITY_en.md) and [COMPLIANCE_en.md](../COMPLIANCE_en.md).

## Troubleshooting

| Symptom | Resolution |
| --- | --- |
| Port occupied | `open` automatically switches ports; use `status` to check the actual port and see whether `.bdy-guard.log` records foreign occupation. |
| Service fails to start | Run `serve --port 4178` in a terminal to see the error directly. |
| Empty shell page or no sessions | Confirm it was opened via `open` or `serve`, not a static file server; on the first run, wait for collection to finish. |
| Sessions missing from an old directory | Check whether `.bdy-roots.json` contains that directory; product configuration changed before installing the skill is not recorded, so write `session-roots.txt` or pass `--roots`. |
| Balance unavailable | Expected degradation when not logged in or when automatic credentials are disabled; you can supply them manually with environment variables, and historical consumption is unaffected. |
| Scheduled task not registered | Check the reason printed by the CLI; with insufficient permissions or policy restrictions it can only be opened manually. |
| Clicking a file does nothing | Confirm the path exists; plain text should go to Notepad and binary files to the system default program. |
| Don't want persistence | `stop` stops the service, `keepalive off` deletes the scheduled task. |

For more historical edge cases, causes and locations see [EDGE-CASES_en.md](./EDGE-CASES_en.md).
