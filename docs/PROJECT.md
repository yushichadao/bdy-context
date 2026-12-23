# 项目说明

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文说明 bdy-context 的定位、身份、核心能力、边界与许可总览。运行机制见 [OPERATIONS.md](./OPERATIONS.md)，与原版的差异见 [DIFFERENCES.md](./DIFFERENCES.md)，上游信息见 [UPSTREAM.md](./UPSTREAM.md)，合规边界见 [COMPLIANCE.md](../COMPLIANCE.md)。


## 身份

| 项目 | 内容 |
| --- | --- |
| 对外产品名 | 上下文看板，界面按八种语言显示对应翻译 |
| 代号 | bdy-context，任何语言下均保留英文，用作技能名、目录名和命令名 |
| 版本 | 以 `package.json` 为准，随上游 dsh-context 发布同步 |
| 维护者 | yushichadao |
| 仓库 | https://github.com/yushichadao/bdy-context |
| 许可证 | Apache License 2.0，Copyright 2026 yushichadao |
| 上游 | bowenliang123 的 dsh-context 项目，Apache-2.0 |
| 支持范围 | Windows 桌面上的 WorkBuddy / WorkBuddy Code |

本项目是独立运行的本地上下文看板，直接读取 WorkBuddy / WorkBuddy Code 在本机生成的会话文件。绿色包内置所需运行组件，解压后即可打开，不需要另行安装开发环境。

界面源自 dsh-context 开源项目，来源与署名见 [UPSTREAM.md](./UPSTREAM.md)。

## 核心能力

上下文洞察：统计、Token 环形图、当前上下文堆叠条、趋势、浏览器、事件、文件活动、命令执行、编队与洞察。

数据适配：默认收集最近 365 天、最多 600 个会话。子 Agent 请求并入父会话，编队视图保留完整消息。扫描根目录跟随产品配置和会话库，不靠 AI 猜目录、不全盘搜索。

积分口径：历史消耗按请求归属到本地数据库记录，余额调用官方只读接口并与本机消耗做同人校验，按账号绑定而非机器 ID；取不到时显示不可用，不编造数字。

本机性：会话、文件、命令、凭据只在本机处理，不外传。唯一出站请求是余额查询。

绿色免安装：Release 包内置 Node 22 与精简 Python 3.14 运行时、采集器、积分助手和预构建看板；源码仓库可用 npm 重建前端。

运维：`open` 一键采集、起服务、开浏览器；`stop` 停服务；`keepalive` 管理 Windows 计划任务保活。命令与排错见 [OPERATIONS.md](./OPERATIONS.md)。

本文所述定位、能力边界与许可署名不变。12.5 的变更都在既有能力内修实现：WorkBuddy Code 积分改为按 `rawUsage.credit` 全量汇总、free 额度 `original_credit` 记 0，与 WorkBuddy 的 `session_usage.credit_json` 直出口径对称；更新检查加自有服务器源；五个 `.bat` 要求管理员权限，保活脚本改 UTF-16LE。项目版本仍是 0.99.0，技能包代号 0.99.0。落点见 [DIFFERENCES.md](./DIFFERENCES.md) 与 [EDGE-CASES.md](./EDGE-CASES.md)。


## 使用边界

看板适用于 Windows 桌面上的 WorkBuddy / WorkBuddy Code。首次打开需要读取本机会话；余额查询默认关闭，开启后才访问官方只读接口。计划任务保活依赖当前用户权限，注册失败时界面会给出提示。

更多边界情况与成因见 [EDGE-CASES.md](./EDGE-CASES.md)。

## 目录

| 路径 | 作用 |
| --- | --- |
| `upstream/` | dsh-context 项目源码快照，原样保留，不直接编辑；树哈希见 [PUBLISHING.md](./PUBLISHING.md) |
| `shims/` | 上游私有依赖的最小替身与数据形状映射 |
| `app/` | 宿主外壳、数据注入、页面内 API 应答与设计变量 |
| `adapters/` | WorkBuddy / WorkBuddy Code 各自的原生技能与命令；`install` 从这里复制 SKILL.md 与命令文件 |
| `commands/` | 命令模板源，与 `adapters/codebuddy/commands/` 内容不同；实际安装以 adapters 下的为准 |
| `bin/` | 采集器、CLI、巡检、系统打开；`bin/runtime/` 为内置 Node 与 Python 运行时 |
| `dist/web/` | 静态入口；bundle 由构建生成，随 Release 提供 |
| `public/` | 静态 logo 素材 |
| `docs/` | 项目、差异、边界、运维、上游与发布文档 |
| `landing.html` | 独立宣传页，自包含单文件 |
| `*.bat` | Windows 一键打开、停止、保活、安装 |
| `session-roots.example.txt` | 显式会话目录配置示例 |
| `LICENSE` / `NOTICE.md` | 本项目许可证、上游归属与改动说明 |

## 许可与第三方组件

- 本项目：Apache License 2.0，全文见根目录 `LICENSE`。
- 上游 dsh-context：Apache License 2.0，Copyright 2025 bowenliang123，全文见 `upstream/LICENSE`。署名与改动说明见 [NOTICE.md](../NOTICE.md)。
- Node.js 22 运行时：`bin/runtime/node.exe` 随仓库和 Release 提供，许可证见 `bin/runtime/NODE-LICENSE`。
- Python 3.14 精简运行时：`bin/runtime/python/` 随仓库和 Release 提供，只含积分助手用到的标准库与 pywin32 扩展，许可证见该目录下的 `LICENSE.txt` 与 `site-packages/win32/License.txt`。
- 构建期依赖：React、Vite、Tailwind CSS、Shiki 等只在修改前端并重新构建时需要，不随绿色包分发 `node_modules`。
- 图标资源：WorkBuddy / WorkBuddy Code / 腾讯云标识为本地展示用素材；上游鲸鱼娘随上游作品保留，不作为本项目自有商标。形象与文案约束见 [COMPLIANCE.md](../COMPLIANCE.md)。
