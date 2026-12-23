# Context Dashboard Wiki
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Context Dashboard is a local context dashboard for WorkBuddy / WorkBuddy Code on Windows, ported from the dsh-context project by bowenliang123. Its product name is "Context Dashboard", and the interface shows the corresponding translation in eight languages: 简体中文, English, 日本語, Español, Français, Deutsch, Русский and Português. The codename bdy-context is a technical identifier and stays in English in every language, used as the skill name, directory name and command name. The current version is v0.99.0, synced with upstream dsh-context releases; this project is not an official version of dsh-context and does not imply upstream endorsement.

## Quick links

| Entry | Address |
| --- | --- |
| Official site | https://cub3d-editor.cn/bdy-context/ |
| Repository | https://github.com/yushichadao/bdy-context |
| Portable package download | https://github.com/yushichadao/bdy-context/releases/latest |
| Security and privacy | https://github.com/yushichadao/bdy-context/security |

## Wiki navigation

- [Quick Start](https://github.com/yushichadao/bdy-context/wiki/Quick-Start): download, install, open the dashboard, stop it and keep it alive.
- [Dashboard features](https://github.com/yushichadao/bdy-context/wiki/Features): six categories of cards, host switching, and how sessions and subagents are handled.
- [Credits and tokens](https://github.com/yushichadao/bdy-context/wiki/Credits-and-Tokens): the two standards for local estimation and actual usage, the balance source and the disable switch.
- [FAQ](https://github.com/yushichadao/bdy-context/wiki/FAQ): support scope, data boundaries, version numbers, updates and troubleshooting.
- [Security and privacy](https://github.com/yushichadao/bdy-context/wiki/Security-and-Privacy): read scope, sensitive implementation and the vulnerability reporting entry.
- [Development and release](https://github.com/yushichadao/bdy-context/wiki/Development): build from source, transform constraints, Releases and upstream boundaries.
- [Links](https://github.com/yushichadao/bdy-context/wiki/Links): official site, repository, Releases, upstream project and licenses.

## What it does

It converts the JSONL sessions that the two tools generate on your machine into a readable panel, answering three questions: what the Agent is currently carrying, where that content came from, and how it is being used. Parsing, statistics and display all happen on your machine; the only outbound request is to read the current account's own balance.
- On 12.23 the version synced to upstream v0.99.0 and WorkBuddy Code became the public name; incrementing sequence numbers in `writeAtomic` temp names removed the rename ENOENT race on concurrent detail writes. Fixed technical keys such as folders, process names, env vars and log paths remain compatible.

## Support scope

Only WorkBuddy / WorkBuddy Code on the Windows desktop is supported. macOS, Linux and browser-only deployments are not supported; a web deployment also lacks the ability to open local system programs.
