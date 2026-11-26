# 源项目：dsh-context

本文说明 `bdy-context` 所基于的上游项目身份、许可、在本仓库中的存在形式，以及分发时必须履行的署名义务。与当前实现的逐项差异见 [DIFFERENCES.md](./DIFFERENCES.md)。

## 身份信息

| 项目 | 内容 |
| --- | --- |
| 名称 | dsh-context（DeepSeek Harness 上下文洞察插件） |
| 版本 | v0.87.1（本机实际安装版本；仓库内 `upstream/` 快照与之接近） |
| 作者 | bowenliang123 |
| 上游仓库 | https://github.com/bowenliang123/dsh-context |
| 许可证 | Apache License 2.0 |
| 版权声明 | Copyright 2025 bowenliang123 |
| 许可证原文 | `upstream/LICENSE`（原样保留，未改写） |

## 源项目做什么

dsh-context 运行在 DeepSeek Harness（DSH）客户端内部，以插件形式挂载在宿主提供的会话、主题、语言与设置弹窗之上。其界面包含上下文统计、Token 环形图、当前上下文占用堆叠条、上下文趋势、上下文浏览器、事件、文件活动、命令执行、编队（fleet）与洞察（overview）等卡片；数据来自 DSH 宿主暴露的会话投影，并可通过 `promptPrefix` / `promptSuffix` 注入宿主的 systemPrompt。

这正是 `bdy-context` 复用的界面层：上游卡片、类名与大部分中文文案被保留，换掉的是宿主、数据源与费用语义。

上游 README 的宣传方式以“你的 Agent 正在携带什么、它如何获得这些内容、它如何使用这些内容”为主线，用卡片表格说明每个入口解答什么问题，结尾附“喜欢它？”的星标引导。`bdy-context` 的文档只借鉴这种结构和提问式表达；上游 README 中的官方推荐、排名、下载量与第三方背书不适用于本项目，不照搬、不改写为本项目所有。

## 在本仓库中的存在形式

- `upstream/` 目录是上游源码快照，按磁盘原样保留，不直接编辑其中任何文件。包含 `client/`（TS / TSX / CSS）、`locale/`、`shared/`（共享类型）、`icon.svg` 与 `LICENSE`。
- README 记录的源文件规模为 215 个文件，按“相对路径 + 文件内容”计算的树哈希为 `c11c276e319474c9f11a478263c197de4e0fe19e197555b95594289583788828`；核验时可据此确认上游快照未被本地改写。
- 上游私有包边界（`UI primitives`、`workspace path`、session projection、cordis、simple-icons、cost、useRowWindow 等）由 `vite.config.mjs` 的 9 条 alias 指到 `shims/` 下的最小替身。
- 界面与文案差异由 `vite.config.mjs` 的构建期 transform（当前 23 个）注入到 `dist/web`，不写回 `upstream/`。因此源码层面的上游文件可与官方仓库逐字节比对。
- 插件信息卡、设置页 hero 与 `NOTICE.md` 保留原作者 bowenliang123 的署名、上游仓库链接与许可证说明。

## 许可与署名义务（Apache-2.0）

Apache License 2.0 允许修改与再分发，但对衍生作品有几项硬性要求，本项目的落实情况如下：

| 条款 | 要求 | 本仓库落实 |
| --- | --- | --- |
| 4(a) | 随作品分发许可证副本 | 根目录 `LICENSE`（本项目）+ `upstream/LICENSE`（上游原文） |
| 4(b) | 修改过的文件须有显著变更说明 | `NOTICE.md` 逐条列出适配层改动 |
| 4(c) | 保留源码中的版权、专利、商标与归属声明 | `upstream/` 原样保留，未删改任何声明 |
| 4(d) | 若上游含 NOTICE，衍生作品须保留其中的归属通知 | `NOTICE.md` 转述并保留上游署名与项目地址 |
| 6 | 不得利用许可暗示上游背书 | 文案统一表述为“dsh-context移植版”，不宣称官方授权 |
| 7 / 8 | 按“as is”提供，无担保、责任有限 | 根 `LICENSE` 与 `upstream/LICENSE` 全文均已包含 |

额外保留项：上游的鲸鱼娘形象随 Apache-2.0 上游作品一并保留，不作为本项目自有商标或原创形象对外宣称；相关决定记录在 [COMPLIANCE.md](../COMPLIANCE.md)。

## 升级上游时的注意事项

构建期 transform 依赖对上游源码的字符串/正则匹配。上游一旦升级，任何结构变化都可能让某个 transform 静默失效（例如文案没换、统计口径回退、分页器消失），且不会报错。建议升级前先为每条 transform 增加“匹配命中数”断言，构建时校验，再逐页比对产物。

## 相关文件

- `upstream/LICENSE`：上游许可证原文（含 `Copyright 2025 bowenliang123`）。
- `NOTICE.md`：上游归属与本适配版改动清单。
- `README.md`：对外产品定位与运行方式。
- [DIFFERENCES.md](./DIFFERENCES.md)：dsh 原版与 bdy 适配版的完整差异。
