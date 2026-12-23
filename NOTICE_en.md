# Context Dashboard (bdy-context)

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Copyright 2026 yushichadao

This file is the attribution and modification notice required by Apache-2.0: upstream ownership, what changes this adapted version makes, the third-party runtimes distributed with the package and their licenses. For project positioning see README_en.md, for full boundaries see COMPLIANCE_en.md, and for release checks see docs/PUBLISHING_en.md.

This product contains the source code of the dsh-context project developed by bowenliang123 and its derivative implementation
(https://github.com/bowenliang123/dsh-context), licensed under the Apache License 2.0.
The full text of the upstream license is preserved as-is in upstream/LICENSE.

The upstream client source code, shared types, language dictionaries and CSS are preserved as-is under `upstream/`,
and interface differences come from build-time transforms, the host shell and the data-source adaptation layer, not from
direct edits to upstream files. `upstream/` currently has 217 source files (including the controlled-update timeline interaction files); see
docs/PUBLISHING_en.md for the tree hash and verification method.

Context Dashboard is a port of the dsh-context project, maintained by yushichadao, for local context visualization on
WorkBuddy / WorkBuddy Code on Windows. The porting target is the dsh-context project itself, not
a complete snapshot of any single upstream version; the public product name is "Context Dashboard", the interface displays the corresponding
translation in eight languages, the version number is synchronized with upstream dsh-context releases, and the current value follows `package.json`; "bdy-context"
is the codename, kept in English in all languages, used as the internal skill name, directory name and command name.

Changes in this adapted version:

- Private UI and workspace path packages are replaced at build time with minimal substitutes under `shims/`; import statements and source files in `upstream/` are left unchanged.
- `bin/collect.mjs` maps WorkBuddy / WorkBuddy Code JSONL sessions to the upstream Timeline data format; session names, subagent attribution, real cwd, command and file sequence numbers, and credit consumption are all adapted at this layer. Session root directories are discovered uniformly by `bin/lib/transcript.mjs`, following the directories saved by the product and remembering historical locations in the local `.bdy-roots.json`.
- `app/main.jsx` and `app/shell.css` provide an independent host shell that mounts the upstream ContextView, FleetView and OverviewPanel; the trace page has been removed. Pagination, fixed viewports, card alignment, system file opening and settings page layout differences are handled by the host layer.
- `app/api-shim.js` answers upstream HTTP routes in-page, and `bin/cli.mjs` additionally provides local routes such as live, collect, ping, media, detail and open; empty results preserve the true state and no data is fabricated.
- `app/host-vars.css` embeds design variables so that standalone operation does not require DeepSeek Harness.
- `adapters/` provides native skills and commands for WorkBuddy / WorkBuddy Code.
- `bin/` provides the collector, CLI, guard and Windows scheduled-task keep-alive; the scheduled task is registered by `bin/lib/autostart.mjs`, and registration failures print the reason without affecting manual opening.
- `vite.config.mjs` reads the version number from `package.json` at build time, aligning the Chinese product name to "Context Dashboard + current version", using corresponding translations in other interface languages, and keeping the codename bdy-context in English in all languages; it also points the time display,
  time zone, wording, paginator and plugin info card project links to yushichadao/bdy-context,
  and rewrites the Token footer wording in all eight languages according to local semantics. The original author's attribution and upstream project link remain in
  the plugin settings page, this file and upstream/LICENSE, satisfying Apache-2.0 attribution requirements.

The upstream whale girl mascot is preserved along with the Apache-2.0 upstream work and is not claimed as this project's own trademark or
original mascot. This project does not use the Tencent buddy mascot.

The portable package includes the following third-party runtimes, solely for running this dashboard locally:

- Node.js 22 runtime: `bin/runtime/node.exe`, license in `bin/runtime/NODE-LICENSE` (MIT and various third-party licenses).
- Python 3.14 slim runtime: `bin/runtime/python/`, containing only the standard library and extensions used by `live-credits.py`, license in `bin/runtime/python/LICENSE.txt` (Python Software Foundation License).
- pywin32: `bin/runtime/python/site-packages/win32/`, used to read the login state in the desktop application process; license in `bin/runtime/python/site-packages/win32/License.txt`.

These runtimes are not modified, do not embed user data, and do not carry anyone's sessions, credit snapshots or credentials in the package.

This adapted version is also released under the Apache License 2.0, full text at:
http://www.apache.org/licenses/LICENSE-2.0
