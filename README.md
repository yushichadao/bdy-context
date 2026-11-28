# 上下文看板 · bdy-context

[![最新版本](https://img.shields.io/github/v/release/yushichadao/bdy-context?label=version)](https://github.com/yushichadao/bdy-context/releases/latest)
[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

版本号的唯一来源是 [`package.json`](./package.json) 的 `version`，界面角标、绿色包与本文档的动态版本徽章都从 GitHub Releases 派生；正文不写死具体版本。

Windows 桌面上 WorkBuddy / CodeBuddy 的本地上下文看板。它把两端在本机生成的 JSONL 会话转成可读面板，回答三个问题：Agent 正在携带什么，这些内容从哪里来，它们如何被使用。

这是 dsh-context 项目的移植版，版本号随上游 dsh-context 发布同步（当前版本见上方动态徽章或 `package.json`），由 yushichadao 维护，上游作者是 bowenliang123。看板复用上游的 Context、Fleet 与洞察界面，数据源、宿主外壳和保活链路换成了本机实现。它不是 dsh-context 的官方版本，也不表示获得上游背书。

只适配 Windows 桌面上的 WorkBuddy / CodeBuddy，不支持 macOS、Linux 或纯浏览器部署。

## 看板内容

| 卡片 | 解答的问题 |
| --- | --- |
| 上下文统计 / Token 统计 | 一次会话用了多少上下文，系统提示词、工具定义、用户消息、注入内容、助手回复和工具结果各占多少。 |
| 当前上下文 | 此刻模型窗口里有什么，堆叠条按完整窗口显示各项占用。 |
| 上下文时间线 | 每轮请求让窗口增长多少，压缩、剪枝、技能注入和模型切换发生在哪一步。 |
| 上下文浏览器 | 任意一步的原文是什么，工具参数、工具结果与助手回复能否展开核对。 |
| 事件 / 文件活动 / 命令执行 | Agent 读过写过哪些文件、执行过哪些命令、结果如何。 |
| 编队与洞察 | 当前 Agent、父级和子 Agent 是什么关系；多个会话合起来看上下文怎么变化。 |

看板内可切换 WorkBuddy、CodeBuddy 或两者合看。会话标题和路径取自 transcript 的真实值，子 Agent 不单列为会话，但在时间线、统计和编队里完整保留。长列表每页 50 条，列表窗口按视口高度固定并内部滚动，翻页器贴卡片底。时间戳按浏览器语言本地化，活跃时长用无限 `H:MM:SS`，空闲超过 30 分钟不计。

这些界面与阅读细节的由来见 [DIFFERENCES.md](./docs/DIFFERENCES.md)。

## 快速开始

绿色包免安装，目标机器不需要另装 Node、Python、npm 或 node_modules。`bin/runtime/node.exe` 是内置 Node 22，`bin/runtime/python/` 是内置 Python 3.14，都不读系统 PATH、不写注册表。包内 `app/data/` 只有空桩，不带任何人的会话正文；首次运行会在本机采集。

[下载最新绿色包](https://github.com/yushichadao/bdy-context/releases/latest)（始终指向最新版本），或从 [Releases 页面](https://github.com/yushichadao/bdy-context/releases) 查看历史版本。附件文件名与 SHA256 以对应 Release 页面附件旁 GitHub 显示的 digest 为准。

1. 让 AI 打开：把目录放到 WorkBuddy / CodeBuddy 的 skills 目录，说一句“打开上下文看板”。AI 按 `SKILL.md` 执行。
2. 手动打开：Windows 下双击 `打开看板.bat`。

等价命令，`SKILL_DIR` 是技能根目录：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` 在缺少本机快照时先采集，再后台启动服务并打开浏览器；已有快照直接复用，服务运行期间按 transcript 变化做增量刷新。端口被占用时自动换空闲端口。

停服务用 `stop`，只停当前服务、保留计划任务；`keepalive off` 才彻底关闭常驻巡检。完整的启动流程、命令清单、保活机制与排错见 [OPERATIONS.md](./docs/OPERATIONS.md)。

## 会话、文件与积分

会话标题和路径都取自 transcript 的真实值，Windows 反斜杠保持完整。默认收集最近 365 天、最多 600 个会话。扫描目录由程序在本机从五类来源解析，不靠 AI 猜、不全盘搜索；装技能前就已改走且产品不留痕的旧目录无法自动恢复，需要用户显式补配置。

看板里的文件和目录点击后走本机系统程序：目录用资源管理器，文本和代码用记事本，二进制或媒体交给系统默认程序；路径不存在会明确失败。

会话里记录的 prompt / output 数值作为实际值单独显示，看板只读本地 transcript，不向模型供应商请求；组成项按约 4 字符 ≈ 1 token 加固定开销从 transcript 重建，标为估算，两者不混用。积分不是货币，不拿 DeepSeek 模型价格去解释 bdy 的费用数字。

积分分两部分：历史消耗来自本机 `workbuddy.db`，按请求归属，不依赖登录；账户余额调用 workbuddy.cn 的只读接口，并与本机消耗做同人校验，按账号绑定而非机器 ID，同一账号换机器也能拿到实时值。取不到余额时显示不可用，不编造数字。凭证优先级、同人校验与关闭开关见 [OPERATIONS.md](./docs/OPERATIONS.md) 与 [SECURITY.md](./SECURITY.md)。

## 从源码重建

仓库跟踪源码、内置 Node 与 Python 运行时和空桩数据，不跟踪 `dist/web/assets/` 构建产物、`app/data/` 真实快照与本机运行态文件。绿色 Release 包在仓库内容之外额外带上当前 `index.html` 引用的那一份预构建 bundle。

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

构建只写 `dist/web/`，不修改 `upstream/`。前端源码改动后必须重新构建，Release 包里的产物才会生效。仓库与发布包的完整边界、发布前检查见 [PUBLISHING.md](./docs/PUBLISHING.md)。

## 文档导航

| 文档 | 内容 |
| --- | --- |
| [PROJECT.md](./docs/PROJECT.md) | 项目定位、身份、核心能力、边界与许可总览 |
| [OPERATIONS.md](./docs/OPERATIONS.md) | 启动、保活、停止、排错、采集、积分凭证与系统打开的运行手册 |
| [DIFFERENCES.md](./docs/DIFFERENCES.md) | dsh 原版与 bdy 适配版的逐项差异 |
| [EDGE-CASES.md](./docs/EDGE-CASES.md) | 边界情况、解决方案与不承诺项的总表 |
| [UPSTREAM.md](./docs/UPSTREAM.md) | 上游身份、许可署名义务与升级流程 |
| [PUBLISHING.md](./docs/PUBLISHING.md) | 仓库与 Release 边界、发布检查清单、树哈希权威值 |
| [SECURITY.md](./SECURITY.md) / [COMPLIANCE.md](./COMPLIANCE.md) / [CONTRIBUTING.md](./CONTRIBUTING.md) | 安全隐私、合规红线与贡献约定 |
| [NOTICE.md](./NOTICE.md) | 上游署名、适配改动与第三方运行时许可 |

对外产品名是“上下文看板”，界面按八种语言显示对应翻译；`bdy-context` 是代号，任何语言下都保留英文，用作技能名、目录名和命令名。上游 dsh-context 版权归 bowenliang123，采用 Apache-2.0；本适配版同样采用 Apache-2.0，版权归 yushichadao（2026），改动与署名见 [NOTICE.md](./NOTICE.md)。本项目不是 dsh-context 的官方版本，也不表示获得上游背书。

欢迎提交 issue 和 pull request：https://github.com/yushichadao/bdy-context
