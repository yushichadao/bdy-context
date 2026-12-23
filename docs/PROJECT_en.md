# Project Overview

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

This document explains bdy-context's positioning, identity, core capabilities, boundaries and license overview. For runtime mechanisms see [OPERATIONS_en.md](./OPERATIONS_en.md), for differences from the original version see [DIFFERENCES_en.md](./DIFFERENCES_en.md), for upstream information see [UPSTREAM_en.md](./UPSTREAM_en.md), and for compliance boundaries see [COMPLIANCE_en.md](../COMPLIANCE_en.md).


## Identity

| Item | Content |
| --- | --- |
| Public product name | Context Dashboard, with the corresponding translation shown in the interface in eight languages |
| Codename | bdy-context, kept in English in all languages, used as the skill name, directory name and command name |
| Version | Follows `package.json`, synchronized with upstream dsh-context releases |
| Maintainer | yushichadao |
| Repository | https://github.com/yushichadao/bdy-context |
| License | Apache License 2.0, Copyright 2026 yushichadao |
| Upstream | bowenliang123's dsh-context project, Apache-2.0 |
| Supported scope | WorkBuddy / WorkBuddy Code on Windows desktop |

This project is a standalone local context dashboard that directly reads session files generated locally by WorkBuddy / WorkBuddy Code. The portable package bundles the required runtime components, so it can be opened after extraction without installing a separate development environment.

The interface comes from the open-source dsh-context project; see [UPSTREAM_en.md](./UPSTREAM_en.md) for the source and attribution.

## Core capabilities

Context insights: statistics, Token ring chart, current context stacked bar, trends, browser, events, file activity, command execution, fleet and insights.

Data adaptation: by default collects the last 365 days and up to 600 sessions. Subagent requests are merged into the parent session and the fleet view preserves complete messages. Scan root directories follow the product configuration and session database, without relying on AI to guess directories or full-disk search.

Credit semantics: historical consumption is attributed by request to local database records, the balance calls the official read-only API and is checked for same-identity against local consumption, bound by account rather than machine ID; when unavailable it is shown as unavailable and no numbers are fabricated.

Locality: sessions, files, commands and credentials are processed only on the local machine and never sent out. The only outbound request is the balance query.

Portable and installation-free: the Release package bundles the Node 22 and slim Python 3.14 runtimes, the collector, the credit helper and a prebuilt dashboard; the frontend can be rebuilt with npm from the source repository.

Operations: `open` collects, starts the service and opens the browser in one step; `stop` stops the service; `keepalive` manages Windows scheduled-task keep-alive. For commands and troubleshooting see [OPERATIONS_en.md](./OPERATIONS_en.md).

The positioning, capability boundaries and license attribution described here are unchanged. The 12.5 changes only fix implementations within existing capabilities: WorkBuddy Code credits now sum all `rawUsage.credit` with free-quota `original_credit` recorded as 0, symmetric with WorkBuddy's direct `session_usage.credit_json`; update check adds a self-hosted source; all five `.bat` require administrator rights and the keepalive script uses UTF-16LE. The project version stays 0.99.0 and the skill package is 0.99.0. See [DIFFERENCES.md](./DIFFERENCES_en.md) and [EDGE-CASES.md](./EDGE-CASES_en.md).


## Usage boundaries

The dashboard is intended for WorkBuddy / WorkBuddy Code on Windows desktop. The first open needs to read local sessions; the balance query is disabled by default and only accesses the official read-only API once enabled. Scheduled-task keep-alive depends on the current user's permissions, and the interface gives a prompt when registration fails.

For more edge cases and their causes see [EDGE-CASES_en.md](./EDGE-CASES_en.md).

## Directory structure

| Path | Purpose |
| --- | --- |
| `upstream/` | Snapshot of the dsh-context project source, preserved as-is and not edited directly; tree hash in [PUBLISHING_en.md](./PUBLISHING_en.md) |
| `shims/` | Minimal substitutes and data-shape mappings for upstream private dependencies |
| `app/` | Host shell, data injection, in-page API responses and design variables |
| `adapters/` | Native skills and commands for WorkBuddy / WorkBuddy Code respectively; `install` copies SKILL.md and command files from here |
| `commands/` | Command template source, different from `adapters/codebuddy/commands/`; actual installation follows the files under adapters |
| `bin/` | Collector, CLI, guard and system open; `bin/runtime/` holds the bundled Node and Python runtimes |
| `dist/web/` | Static entry point; the bundle is generated by the build and shipped with the Release |
| `public/` | Static logo assets |
| `docs/` | Project, differences, edge cases, operations, upstream and publishing documents |
| `landing.html` | Standalone landing page, a self-contained single file |
| `*.bat` | Windows one-click open, stop, keep-alive and install scripts |
| `session-roots.example.txt` | Example of explicit session directory configuration |
| `LICENSE` / `NOTICE.md` | This project's license, upstream attribution and modification notice |

## License and third-party components

- This project: Apache License 2.0, full text in the root `LICENSE`.
- Upstream dsh-context: Apache License 2.0, Copyright 2025 bowenliang123, full text in `upstream/LICENSE`. For attribution and modification notice see [NOTICE_en.md](../NOTICE_en.md).
- Node.js 22 runtime: `bin/runtime/node.exe` is provided with the repository and Release, license in `bin/runtime/NODE-LICENSE`.
- Python 3.14 slim runtime: `bin/runtime/python/` is provided with the repository and Release, containing only the standard library and pywin32 extensions used by the credit helper, licenses in `LICENSE.txt` and `site-packages/win32/License.txt` under that directory.
- Build-time dependencies: React, Vite, Tailwind CSS, Shiki and others are needed only when modifying the frontend and rebuilding; `node_modules` is not distributed with the portable package.
- Icon assets: the WorkBuddy / WorkBuddy Code / Tencent Cloud logos are assets for local display; the upstream whale girl mascot is preserved with the upstream work and is not claimed as this project's own trademark. For image and wording constraints see [COMPLIANCE_en.md](../COMPLIANCE_en.md).
