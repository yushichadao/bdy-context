# Upstream Project: dsh-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

This document covers only the upstream: who it is, in what form it is placed in this repository, what attribution obligations we bear when distributing, and what to re-check when upgrading. For differences from the current implementation see [DIFFERENCES_en.md](./DIFFERENCES_en.md), for release checks and the authoritative tree hash see [PUBLISHING_en.md](./PUBLISHING_en.md), and for the attribution and change list see [NOTICE_en.md](../NOTICE_en.md).


## Identity

| Item | Content |
| --- | --- |
| Name | dsh-context, a DeepSeek Harness context insights plugin |
| Version policy | This project ports the dsh-context project; the version number is synchronized with upstream releases and the current value follows `package.json` |
| Author | bowenliang123 |
| Upstream repository | https://github.com/bowenliang123/dsh-context |
| License | Apache License 2.0 |
| Copyright notice | Copyright 2025 bowenliang123 |
| License text | `upstream/LICENSE`, preserved as-is |

## What the source project does

dsh-context runs inside the DeepSeek Harness client as a plugin mounted on the host-provided sessions, theme, language and settings dialog. The interface includes cards for context stats, Token ring chart, current context stacked bar, context timeline, context browser, events, file activity, command execution, fleet and insights; data comes from session projections exposed by the DSH host, and `promptPrefix` / `promptSuffix` can inject into the host systemPrompt.

This is exactly the interface layer that bdy-context reuses: upstream cards, class names and most Chinese wording are preserved, while the host, data source and cost semantics are replaced.

The upstream README promotes itself through three guiding questions, uses a card table to explain what question each entry answers, and ends with a star prompt. This project borrows only that structure and question-based expression, not official recommendations, rankings, download counts or third-party endorsements.

## Form in this repository

- `upstream/` consists of a source snapshot of the dsh-context project, in which the timeline interaction files come from later controlled updates; apart from these controlled files it is preserved byte-for-byte and is not edited directly. It contains `client/`, `locale/`, `shared/`, `icon.svg` and `LICENSE`.
- There are 217 source files, not byte-for-byte identical to any single upstream tag. The authoritative tree hash and verification command are in [PUBLISHING_en.md](./PUBLISHING_en.md).
- The upstream private package boundary is pointed by aliases in `vite.config.mjs` to minimal substitutes under `shims/`; other interface and wording differences are injected into `dist/web` by build-time transforms and are not written back to `upstream/`.
- The plugin info card, settings page hero and [NOTICE_en.md](../NOTICE_en.md) preserve the original author's attribution, the upstream repository link and the license description; display fields in frontmatter are not adjusted with ordinary changes.

The upstream identity, Apache-2.0 attribution and the principle of keeping `upstream/` byte-for-byte unchanged remain. No new upstream file was synchronized in a controlled way in 12.5; all changes are in local layers: `bin/lib/transcript.mjs` credits and last message, `bin/lib/update-check.mjs` dual update source, `bin/lib/autostart.mjs` VBS encoding, `bin/lib/browser-cookie.mjs` window hiding, `bin/lib/live-credits.py` process names, `upstream/client/styles/stats.css` question mark 1px and `bin/cli.mjs` forced rebuild. Only `stats.css` inside `upstream/` saw a UI micro-adjustment; no new upstream version was introduced. Tree hash and upgrade verification follow [PUBLISHING.md](./PUBLISHING_en.md). On 12.23 the version number was synced with upstream v0.99.0, but no new upstream files were controlled-synced into `upstream/`; all changes stay in local layers: WorkBuddy Code becomes the public name (fixed technical keys such as folders, process names, env vars and log paths remain compatible), and the collector `bin/collect.mjs` adds an incrementing sequence to `writeAtomic` temp names and deduplicates detail targets, removing the concurrent snapshot abort.


## Licensing and attribution obligations

The Apache License 2.0 permits modification and redistribution but imposes several hard requirements on derivative works:

| Clause | Requirement | How this repository complies |
| --- | --- | --- |
| 4(a) | Distribute a copy of the license with the work | Root `LICENSE` and `upstream/LICENSE` |
| 4(b) | Modified files must carry prominent change notices | [NOTICE_en.md](../NOTICE_en.md) lists adaptation-layer changes item by item |
| 4(c) | Retain copyright, patent, trademark and attribution notices in source | `upstream/` preserved as-is |
| 4(d) | If upstream includes a NOTICE, derivatives must retain the attribution notice | [NOTICE_en.md](../NOTICE_en.md) restates and preserves upstream attribution and project address |
| 6 | Do not use the license to imply upstream endorsement | Uniformly described as "a port of the dsh-context project" |
| 7 / 8 | Provided "as is", without warranty, with limited liability | Both full license texts include these terms |

Additional retained item: the upstream whale girl mascot is preserved along with the Apache-2.0 upstream work and is not claimed as this project's own trademark or original mascot. The related decision is recorded in [COMPLIANCE_en.md](../COMPLIANCE_en.md).

## Upgrading upstream

Build-time transforms rely on string or regex matching against upstream source. After an upstream upgrade, structural changes may cause a rewrite to stop matching — for example, wording not changed, statistics semantics reverted or the paginator disappearing. `vite.config.mjs` now counts hits for each transform and checks them against a required list at the end of the build; a zero hit count raises an error. The full statistics are printed at the end of the build output; check this table first when upgrading.

Recommended before upgrading:

1. Back up the current `upstream/` tree hash.
2. Run `npm run build`, confirm there are no zeros in the hit statistics and no `[transform-audit]` errors; add new rewrites to the required list as well.
3. After building, compare the Context, Fleet, insights and settings pages and the five paginators page by page, confirming paginators are pinned to the bottom and lists scroll internally.
4. Confirm the five categories of session root directory sources and the historical root directory memory have not regressed due to the upgrade.
5. Update [NOTICE_en.md](../NOTICE_en.md), [DIFFERENCES_en.md](./DIFFERENCES_en.md) and the hash record, then publish the portable package.

Do not edit `upstream/` source directly to adapt to the host; place all changes in the host layer, shims or build-time transforms.
