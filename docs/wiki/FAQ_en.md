# FAQ
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Is this an official version of dsh-context?

No. It is a port of the dsh-context project, maintained by yushichadao. The version number is synced with upstream releases, but that does not imply upstream endorsement. Upstream copyright belongs to bowenliang123 and is licensed under Apache-2.0.

## Which systems are supported?

Only WorkBuddy / WorkBuddy Code on the Windows desktop. macOS, Linux and browser-only deployments are not supported.

## Is data uploaded?

No. Sessions, files, commands and credentials are processed only on your machine. The only outbound request is the balance query; session content, tokens, cookies and local paths are not uploaded to any external server.

## Why can't some session directories be scanned?

The scan directories are resolved by the program from the product configuration and session database; it does not guess directories or search the whole disk. An old directory that was switched away from before the skill was installed and left no trace in the product cannot be recovered automatically and must be added explicitly in `session-roots.txt`. That file contains local paths and is excluded by .gitignore.

## Why do credits show as unavailable?

Possible causes are unreadable credentials, a rejected API request, a rejected cross-account snapshot, or an unreachable network. The dashboard does not invent numbers. The real reason is in the failure reason, not generically written as "not logged in".

## How do I update?

Go to https://github.com/yushichadao/bdy-context/releases/latest to download a new portable package and extract it to replace the old one. `bin/lib/update-check.mjs` in the repository checks this repository's releases/latest, and the plugin info card shows an update badge.

## Why is some upstream feature missing?

Features that depend on DeepSeek Harness, such as system-prompt prefixes and suffixes, server-side increments and the right-sidebar Context panel, were not ported. See the repository's `docs/EDGE-CASES.md` for the complete boundaries.

Back to [Wiki Home](Home).
