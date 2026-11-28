# 项目说明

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
| 支持范围 | Windows 桌面上的 WorkBuddy / CodeBuddy |

本项目是独立运行的本地上下文看板。它把 WorkBuddy / CodeBuddy 在本机生成的 JSONL 会话映射成上游 Timeline 数据格式，复用上游前端组件与 CSS，再套上自己的宿主外壳、采集器和 API 层。它不需要 DeepSeek Harness，也不要求目标机器安装 Node、npm 或 Python——内置 Node 22 与 Python 3.14 运行时随包提供，均不依赖系统 PATH 或注册表。

移植对象是 dsh-context 项目本身，不是某一个上游版本的完整快照；版本号随上游发布同步。具体版本时点与上游署名只用于说明 `upstream/` 快照的文件来源，不构成本产品的版本基线或官方背书。

## 核心能力

上下文洞察：统计、Token 环形图、当前上下文堆叠条、趋势、浏览器、事件、文件活动、命令执行、编队与洞察。

数据适配：默认收集最近 365 天、最多 600 个会话。子 Agent 请求并入父会话，编队视图保留完整消息。扫描根目录跟随产品配置和会话库，不靠 AI 猜目录、不全盘搜索。

积分口径：历史消耗按请求归属到本地数据库记录，余额调用官方只读接口并与本机消耗做同人校验，按账号绑定而非机器 ID；取不到时显示不可用，不编造数字。

本机性：会话、文件、命令、凭据只在本机处理，不外传。唯一出站请求是余额查询。

绿色免安装：Release 包内置 Node 22 与精简 Python 3.14 运行时、采集器、积分助手和预构建看板；源码仓库可用 npm 重建前端。

运维：`open` 一键采集、起服务、开浏览器；`stop` 停服务；`keepalive` 管理 Windows 计划任务保活。命令与排错见 [OPERATIONS.md](./OPERATIONS.md)。

## 边界

本项目明确不做的事，不在文档或界面里说成已经具备：

1. 系统提示词前后缀不生效，设置项已从八语言移除。
2. `delta` 固定为 null，退回本地快照差分，不是服务端增量。
3. 手动强制刷新是全量扫描，不适合频繁点击；自动路径才是增量。
4. 只适配 Windows 桌面，不支持 macOS、Linux 和纯浏览器部署。
5. 系统打开只在本机有效，网页部署不具备该能力。
6. 计划任务注册依赖 Windows 权限，失败时 CLI 打印原因，不承诺任意电脑绝对常驻。
7. 安装技能前就已改走且产品不留痕的旧会话目录无法自动恢复，需要显式补配置。
8. 积分不是货币，本机累计不含云端和其他设备。
9. 构建期 transform 依赖对上游源码的字符串或正则匹配，上游升级后需逐项校验。

边界的完整成因、解决方案与落点见 [EDGE-CASES.md](./EDGE-CASES.md)。

## 目录

| 路径 | 作用 |
| --- | --- |
| `upstream/` | dsh-context 项目源码快照，原样保留，不直接编辑；树哈希见 [PUBLISHING.md](./PUBLISHING.md) |
| `shims/` | 上游私有依赖的最小替身与数据形状映射 |
| `app/` | 宿主外壳、数据注入、页面内 API 应答与设计变量 |
| `adapters/` | WorkBuddy / CodeBuddy 各自的原生技能与命令；`install` 从这里复制 SKILL.md 与命令文件 |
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
- 图标资源：WorkBuddy / CodeBuddy / 腾讯云标识为本地展示用素材；上游鲸鱼娘随上游作品保留，不作为本项目自有商标。形象与文案约束见 [COMPLIANCE.md](../COMPLIANCE.md)。
