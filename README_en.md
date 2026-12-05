# Context Dashboard · bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

[![Latest version](https://img.shields.io/github/v/release/yushichadao/bdy-context?label=version)](https://github.com/yushichadao/bdy-context/releases/latest)
[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[Watch the real operation demo](https://cub3d-editor.cn/bdy-context/#demo)

A local context dashboard for WorkBuddy / CodeBuddy on Windows. It turns the JSONL sessions these two tools generate on your machine into a readable panel, answering three questions: what the Agent is currently carrying, where that content came from, and how it is being used.

The interface is available in eight languages: Simplified Chinese, English, Japanese, Spanish, French, German, Russian and Portuguese. Session parsing is done entirely on your machine, no account is needed, and session content is never uploaded to an external server.


## 2026-12-05 Update

- Two downloads: portable package `bdy-context-v0.90.1.zip` and skill package `bdy-context-skill-bootstrap-v0.90.5.zip`, both available from the repo home, GitHub Pages and the official site. The project version stays 0.90.1 and the skill package is 0.90.5.
- Credit basis: CodeBuddy now sums `rawUsage.credit` across all model calls in a turn, and records `original_credit` of free quota as 0 per the official usage detail; a 21.9M-token session is corrected from 36.20 to 578.15, symmetric with WorkBuddy reading `session_usage.credit_json` directly.
- Update check adds a self-hosted source and falls back to GitHub when unreachable; all five `.bat` files must run as administrator; the keepalive script now uses UTF-16LE so Chinese paths no longer fail. See [TIMELINE](./docs/TIMELINE_en.md).

## What the dashboard shows

| Card | Question it answers |
| --- | --- |
| Context stats / Token stats | How much context a session used, and how much is taken by the system prompt, tool definitions, user messages, injected content, assistant replies and tool results. |
| Current context | What is in the model window right now; the stacked bar shows each item against the full window. |
| Context timeline | How much each request grew the window, and at which step compaction, pruning, skill injection and model switches happened. |
| Context browser | The original text of any step, with tool parameters, tool results and assistant replies that can be expanded and checked. |
| Events / File activity / Command execution | Which files the Agent read or wrote, which commands it ran, and what the results were. |
| Fleet and insights | The relationship between the current Agent, its parent and subagents; how context changes when multiple sessions are viewed together. |

The dashboard lets you switch between WorkBuddy, CodeBuddy, or both combined. Session titles and paths come from local records, and subagents are fully preserved in the timeline, statistics and fleet views.

Current context prefers the real usage recorded by WorkBuddy / CodeBuddy itself; in newer CodeBuddy transcripts the skills token share is counted in its own category.

## Quick start

The portable package works after extraction, with no separate installation of Node, Python or npm. The release package contains only stub data and no one's session content.

[Download the latest portable package](https://github.com/yushichadao/bdy-context/releases/latest) (always points to the latest version), or see the [Releases page](https://github.com/yushichadao/bdy-context/releases) for history.

[Download the skill package (v0.90.5)](https://github.com/yushichadao/bdy-context/releases/download/v0.90.1/bdy-context-skill-bootstrap-v0.90.5.zip) (for the skill marketplace or a local skills directory; the portable package is downloaded and verified on first run).

1. Let the AI open it: put the directory in the WorkBuddy / CodeBuddy skills directory and say "open the context dashboard".
2. Open it manually: on Windows, double-click `打开看板.bat`.
   > Permissions: all five `.bat` files must be run as administrator (right-click, Run as administrator). The scripts detect this and request elevation; confirm the UAC prompt. Declining breaks install and keepalive, but the dashboard can still be opened from the CLI.

Once the service starts, the browser opens the local page automatically. The first run generates a session snapshot on your machine; later runs reuse it. If the port is occupied, a free one is chosen automatically.

## Sessions and credits

By default the dashboard reads the last 365 days and up to 600 sessions; the range can be adjusted at startup. It only reads local transcripts and never modifies the original session files.

The prompt / output values recorded in a session are shown as recorded; composition items are rebuilt with local estimation. The two are labeled separately and never mixed.

Credits come in two parts: historical usage from the local database, attributed by request; account balance from the official read-only API. When the balance cannot be retrieved, the interface shows it as unavailable. See [SECURITY_en.md](./SECURITY_en.md) for how to disable automatic credential reading.

Files and directories in a session can be opened with local programs: directories in File Explorer, text and code in Notepad, and other files with the system default program.

## Documentation

| Document | Content |
| --- | --- |
| [PROJECT_en.md](./docs/PROJECT_en.md) | Project positioning, capabilities, boundaries and license overview |
| [OPERATIONS_en.md](./docs/OPERATIONS_en.md) | Startup, keep-alive, shutdown and troubleshooting |
| [DIFFERENCES_en.md](./docs/DIFFERENCES_en.md) | Interface origin and design notes |
| [EDGE-CASES_en.md](./docs/EDGE-CASES_en.md) | Boundary cases |
| [UPSTREAM_en.md](./docs/UPSTREAM_en.md) | Upstream project and license attribution |
| [PUBLISHING_en.md](./docs/PUBLISHING_en.md) | Release checks and version information |
| [SECURITY_en.md](./SECURITY_en.md) / [COMPLIANCE_en.md](./COMPLIANCE_en.md) / [CONTRIBUTING_en.md](./CONTRIBUTING_en.md) | Security and privacy, compliance notes and contribution guide |
| [NOTICE_en.md](./NOTICE_en.md) | Upstream attribution, adaptation notes and third-party licenses |
| [TIMELINE_en.md](./docs/TIMELINE_en.md) | Update log: important milestones from newest to oldest |
| [DEVELOPMENT_en.md](./docs/DEVELOPMENT_en.md) | Development notes: reasons for the port, technical approach and difficulties encountered |

The project codename is bdy-context and its product name is Context Dashboard (the interface shows the appropriate translation in each language). The interface comes from the open-source dsh-context project, copyright bowenliang123; this adaptation is maintained by yushichadao and is also licensed under Apache-2.0. The license text is governed by the English original [LICENSE](./LICENSE), with a Chinese translation in [LICENSE_zh.md](./LICENSE_zh.md); in case of any discrepancy, the English version prevails. Attribution and third-party components are listed in [NOTICE_en.md](./NOTICE_en.md).

Issues and pull requests are welcome: https://github.com/yushichadao/bdy-context
