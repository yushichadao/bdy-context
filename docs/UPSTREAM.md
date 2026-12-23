# 上游项目：dsh-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文只讲上游：它是谁、以什么形式放在本仓库、分发时我们承担哪些署名义务、升级时要复查什么。与当前实现的差异见 [DIFFERENCES.md](./DIFFERENCES.md)，发布检查与树哈希权威值见 [PUBLISHING.md](./PUBLISHING.md)，署名与改动清单见 [NOTICE.md](../NOTICE.md)。


## 身份

| 项目 | 内容 |
| --- | --- |
| 名称 | dsh-context，DeepSeek Harness 上下文洞察插件 |
| 版本口径 | 本项目移植 dsh-context 项目，版本号随上游发布同步，当前值以 `package.json` 为准 |
| 作者 | bowenliang123 |
| 上游仓库 | https://github.com/bowenliang123/dsh-context |
| 许可证 | Apache License 2.0 |
| 版权声明 | Copyright 2025 bowenliang123 |
| 许可证原文 | `upstream/LICENSE`，原样保留 |

## 源项目做什么

dsh-context 运行在 DeepSeek Harness 客户端内部，以插件形式挂载在宿主提供的会话、主题、语言与设置弹窗之上。界面包含上下文统计、Token 环形图、当前上下文堆叠条、上下文趋势、上下文浏览器、事件、文件活动、命令执行、编队和洞察等卡片；数据来自 DSH 宿主暴露的会话投影，并可通过 `promptPrefix` / `promptSuffix` 注入 host systemPrompt。

这正是 bdy-context 复用的界面层：上游卡片、类名和大部分中文文案被保留，换掉的是宿主、数据源与费用语义。

上游 README 的宣传方式以三个提问为主线，用卡片表格说明每个入口解答什么问题，结尾附星标引导。本项目只借鉴这种结构和提问式表达，不照搬官方推荐、排名、下载量或第三方背书。

## 在本仓库中的形式

- `upstream/` 由 dsh-context 项目的源码快照构成，其中时间线交互文件来自后续受控更新；除这批受控文件外按磁盘原样保留，不直接编辑。包含 `client/`、`locale/`、`shared/`、`icon.svg` 与 `LICENSE`。
- 源文件规模为 217 个，不与任何单一上游 tag 逐字节一致。树哈希权威值与核验命令见 [PUBLISHING.md](./PUBLISHING.md)。
- 上游私有包边界由 `vite.config.mjs` 的 alias 指到 `shims/` 下的最小替身；其余界面与文案差异由构建期 transform 注入 `dist/web`，不写回 `upstream/`。
- 插件信息卡、设置页 hero 与 [NOTICE.md](../NOTICE.md) 保留原作者署名、上游仓库链接和许可证说明；frontmatter 里的展示字段不随普通改动调整。

上游身份、Apache-2.0 署名与 `upstream/` 逐字节保留的原则不变。12.5 没有受控同步新的上游文件，改动都在本地层：`bin/lib/transcript.mjs` 的积分与最后消息、`bin/lib/update-check.mjs` 的双更新源、`bin/lib/autostart.mjs` 的 VBS 编码、`bin/lib/browser-cookie.mjs` 的窗口隐藏、`bin/lib/live-credits.py` 的进程名、`upstream/client/styles/stats.css` 的问号 1px 与 `bin/cli.mjs` 的强制重建。`upstream/` 中只有 `stats.css` 这一处界面微调，未引入新上游版本；树哈希与升级核验口径见 [PUBLISHING.md](./PUBLISHING.md)。 12.23 版本号随上游 v0.99.0 同步，但 `upstream/` 仍未受控同步新的上游文件；本次改动都在本地层：对外名称统一为 WorkBuddy Code（目录、进程名、环境变量与日志路径等固定技术键值保持兼容），采集器 `bin/collect.mjs` 的 `writeAtomic` 临时文件名加自增序号并对重复详情目标去重，消除并发写详情导致的快照中断。


## 许可与署名义务

Apache License 2.0 允许修改与再分发，但对衍生作品有几项硬性要求：

| 条款 | 要求 | 本仓库落实 |
| --- | --- | --- |
| 4(a) | 随作品分发许可证副本 | 根目录 `LICENSE` 与 `upstream/LICENSE` |
| 4(b) | 修改过的文件须有显著变更说明 | [NOTICE.md](../NOTICE.md) 逐条列出适配层改动 |
| 4(c) | 保留源码中的版权、专利、商标与归属声明 | `upstream/` 原样保留 |
| 4(d) | 若上游含 NOTICE，衍生作品须保留归属通知 | [NOTICE.md](../NOTICE.md) 转述并保留上游署名与项目地址 |
| 6 | 不得利用许可暗示上游背书 | 统一表述为“dsh-context 项目移植版” |
| 7 / 8 | 按“as is”提供，无担保、责任有限 | 两份许可证全文均已包含 |

额外保留项：上游鲸鱼娘形象随 Apache-2.0 上游作品一并保留，不作为本项目自有商标或原创形象宣称。相关决定记录在 [COMPLIANCE.md](../COMPLIANCE.md)。

## 升级上游

构建期 transform 依赖对上游源码的字符串或正则匹配。上游升级后结构变化可能让某条改写不再命中，例如文案没换、统计口径回退或分页器消失。`vite.config.mjs` 现在会统计每条 transform 的命中数，构建结束时对照必需清单，命中为 0 直接报错；构建输出末尾会打印完整统计，升级时先看这张表。

升级前建议：

1. 先备份当前 `upstream/` 树哈希。
2. 跑一次 `npm run build`，确认命中统计里没有 0，且构建没有报 `[transform-audit]` 错误；新增改写要同步加进必需清单。
3. 构建后逐页比对 Context、Fleet、洞察、设置页与五处分页器，确认翻页器贴底、列表内部滚动。
4. 确认会话根目录的五类来源和历史根目录记忆没有因升级回退。
5. 更新 [NOTICE.md](../NOTICE.md)、[DIFFERENCES.md](./DIFFERENCES.md) 和哈希记录，再发布绿色包。

不要直接编辑 `upstream/` 源码来适配宿主，所有改动都放在宿主层、shims 或构建期 transform。
