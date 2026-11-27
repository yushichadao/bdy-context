# bdy-context

[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

Windows 桌面上 WorkBuddy / CodeBuddy 的本地上下文看板。它把两端在本机生成的 JSONL 会话转成可读面板，回答三个问题：Agent 正在携带什么，这些内容从哪里来，它们如何被使用。

这是 dsh-context v0.87.1 的移植版，由 yushichadao 维护，上游作者是 bowenliang123。看板复用上游的 Context、Fleet 与洞察界面，数据源换成 WorkBuddy / CodeBuddy 本机会话。它不是 dsh-context 的官方版本，也不表示获得上游背书。

只适配 Windows 桌面上的 WorkBuddy / CodeBuddy，不支持 macOS、Linux 或纯浏览器部署。

## 看板内容

| 卡片 | 解答的问题 |
| --- | --- |
| 上下文统计 / Token 统计 | 一次会话用了多少上下文，系统提示词、工具定义、用户消息、注入内容、助手回复和工具结果各占多少。 |
| 当前上下文 | 此刻模型窗口里有什么，堆叠条按完整窗口显示各项占用。 |
| 上下文时间线 | 每轮请求让窗口增长多少，压缩、剪枝、技能注入和模型切换发生在哪一步。 |
| 上下文浏览器 | 任意一步的原文是什么，工具参数、工具结果与助手回复能否展开核对。 |
| 事件 / 文件活动 / 命令执行 | Agent 读过写过哪些文件、执行过哪些命令、结果如何。 |
| 编队 | 当前 Agent、父级和子 Agent 处于什么关系，彼此传了什么消息。 |
| 洞察 | 多个会话合在一起看，上下文随时间怎么变化，哪类内容占得多。 |

看板内可切换 WorkBuddy、CodeBuddy 或两者。长列表每页 50 条，列表窗口按视口高度固定并始终内部滚动，翻页器贴在卡片底部，与列表之间只留几像素间隙。时间戳按浏览器语言本地化，活跃时长用无限 `H:MM:SS`，空闲超过 30 分钟不计时。

## 快速开始

绿色包免安装，目标机器不需要另装 Node、Python、npm 或 node_modules。`bin/runtime/node.exe` 是内置 Node 22 运行时，`bin/runtime/python/` 是内置 Python 3.14 运行时（含 `live-credits.py` 所需的 pywin32 扩展），两者都不读系统 PATH、不写注册表。包内 `app/data/` 只有空桩，不带任何人的会话正文；首次运行会在本机采集。

1. 让 AI 打开。把目录放到 WorkBuddy / CodeBuddy 的 skills 目录，然后说“打开上下文看板”。AI 按 `SKILL.md` 的入口执行 `open`。
2. 手动打开。Windows 下双击 `打开看板.bat`。

等价命令如下，`SKILL_DIR` 是技能根目录：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` 在缺少本机快照时先采集，再后台启动服务并打开浏览器。已有快照会直接复用，服务运行期间按 transcript 变化做增量刷新。端口被占用时自动换空闲端口；上次服务仍健康时直接复用。`stop` 只停当前服务，下次 `open` 会恢复。

## 会话与积分

会话标题和路径都取自 transcript 的真实值，Windows 反斜杠保持完整。默认收集最近 365 天、最多 600 个会话。子 Agent 不单独列为会话，但在父会话的时间线、统计和编队视图里完整保留。

扫描哪些目录完全由程序在本机解析，不靠 AI 猜，也不全盘搜索。来源有五类：产品运行时导出的 `WORKBUDDY_CONFIG_DIR` / `CODEBUDDY_CONFIG_DIR`（对应设置里的“系统缓存目录”）、`app-config.json` 里的 `defaultWorkspacePath`（“默认工作空间存储路径”）、两个会话库记录的 cwd、本机历史记忆 `.bdy-roots.json`，以及用户显式配置。改过缓存目录后，产品不保存旧路径，看板靠历史记忆继续扫旧位置。但如果在安装技能之前就已改走、产品又没留下痕迹，旧目录无法自动恢复，这时才需要用户写一行 `session-roots.txt`（示例见 `session-roots.example.txt`），或给一次 `--roots "D:\AI\会话;..."`。目录支持 `~`，多个用分号分隔；配置只影响扫描范围，不复制、不上传会话。

输出文件不需要单独配置。看板从 transcript 里读文件操作的绝对路径，点击时交给本机系统程序打开，放哪都能找到。

服务商报告的 prompt / output 数值作为实际值单独显示；组成项是从 transcript 重建的估算值，两者不混用。积分不是货币，不拿 DeepSeek 模型价格去解释 bdy 的费用数字。

积分分两部分。历史消耗来自 `~/.workbuddy/workbuddy.db` 的 `session_usage.credit_json`，按 `conversationRequestId` 归属到每次请求，不依赖登录。账户余额调用 workbuddy.cn 的只读接口，`loadCredits()` 的实际优先级是：

1. `WORKBUDDY_CREDITS_JSON`：直接给出积分明细。
2. 桌面应用登录态：Windows 上由随包的 `bin/runtime/python/python.exe` 执行 `live-credits.py`，从正在运行的 WorkBuddy 进程读取本次账号 token，并解出账号标识用于和本机消耗做同人校验；token 仅用于这次查询，不落盘。旧版 `live-credits.exe` 仅在内置 Python 缺失时兜底，那时不提供账号标识，界面会明确标注未核对。
3. 显式凭证：`WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`，或 `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`。
4. 已保存的真实 API 快照，仅 `api:` 来源且 `balanceKnown:true` 时采用。
5. 本地数据库真实消耗，余额标记为不可用。
6. 完全无数据时显示不可用，不编造数字。

可用 `WORKBUDDY_ENDPOINT` 覆盖接口地址，`WORKBUDDY_NO_AUTO_CREDENTIALS=1` 关闭自动凭证读取。完整口径见 [OPERATIONS.md](./docs/OPERATIONS.md)。

## 在系统中打开

看板里的文件和目录点击后走本机系统程序：目录用资源管理器，文本和代码文件用记事本，图片等二进制文件交给系统默认程序。没有关联后缀的文件按前 8KB 内容嗅探，纯文本不会被“选择程序”对话框吞掉。路径不存在会明确失败，不做静默跳转。附件地址只经过一次解码，含 `&`、`%`、`+` 的路径也能正确还原。

## 开机保活

保活由 Windows 计划任务 `bdy-context-keepalive` 承担。任务登录时触发，通过 `wscript` 隐藏启动巡检进程，不挂在某个终端或 AI 会话的进程树上。巡检每分钟检查服务，服务被强杀或崩溃后自动重启，并带代码版本自愈与单实例锁。旧的“启动”文件夹启动项会被自动退役，避免重复巡检。

```bash
node bin/cli.mjs keepalive on      # 注册计划任务并立即运行一次
node bin/cli.mjs keepalive status  # 查任务、巡检、服务与端口
node bin/cli.mjs keepalive off     # 删除任务并停止服务
```

Windows 下也可双击 `开启保活.bat` / `关闭保活.bat`。计划任务注册需要当前用户有相应权限；注册失败时 CLI 会打印原因，看板仍可手动打开。`stop` 只停服务，保留计划任务；`keepalive off` 才彻底关闭。这里不承诺任意电脑绝对常驻：公司策略禁用 `schtasks.exe` 或 `wscript.exe`、任务计划程序服务被禁、用户未登录、安全软件拦截等情况都会让保活失效，代码只能打印失败原因。

## 其它命令

```bash
node bin/cli.mjs serve --port 4178 --days 365 --limit 600   # 前台服务
node bin/cli.mjs collect --days 365 --limit 600             # 只采集数据
node bin/cli.mjs all --days 365 --limit 600                 # 采集 + 构建
node bin/cli.mjs install --target both                      # 安装为原生技能
node bin/cli.mjs uninstall --target both                    # 卸载技能与保活
```

绿色包里的命令都可以使用 `bin/runtime/node.exe` 运行，不必依赖系统 PATH；积分助手由 `bin/runtime/python/python.exe` 执行，同样不依赖系统 Python。前端源码改动后才需要 `npm install && npm run build`；日常使用不需要 node_modules。

## 仓库与发布包边界

本仓库就是公开仓库，也是绿色包的来源。仓库内跟踪了源码、上游快照、内置 Node 22 运行时（`bin/runtime/node.exe` 与 `NODE-LICENSE`）、内置 Python 3.14 精简运行时（`bin/runtime/python/`，含 PSF 许可与 pywin32 扩展）、Windows 批处理脚本和空桩数据；不跟踪 `dist/web/assets/` 构建产物、`app/data/` 里的真实快照、`.bdy-*` 运行态文件，以及 `session-roots.txt` 和 `.bdy-roots.json` 这类本机目录配置。

绿色 Release 附件在仓库内容之外额外带上当前 `index.html` 引用的那一份预构建 JS / CSS bundle。从源码重建前端：

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

构建只写 `dist/web/`，不修改 `upstream/`。前端源码改动必须重新构建，Release 包里的产物才会生效。完整检查清单见 [PUBLISHING.md](./docs/PUBLISHING.md)。

## 数据与隐私

会话、文件、命令和凭据只在本机解析与展示，不上传。唯一出站请求是积分余额的只读查询。仓库与绿色包不得携带真实会话、积分明细、Cookie、Token 或浏览器数据库；`.gitignore` 已排除这些数据与运行态文件。详细说明见 [SECURITY.md](./SECURITY.md) 与 [COMPLIANCE.md](./COMPLIANCE.md)。

## 目录

```text
upstream/          上游源码与 CSS，原样保留，不直接编辑
shims/             私有依赖替身
app/               宿主外壳、数据注入、路由应答、主题变量
adapters/          WorkBuddy / CodeBuddy 各自的原生技能与命令
bin/               采集器、CLI、巡检、内置 Node 运行时
dist/web/          静态入口；bundle 由构建生成，随 Release 提供
docs/              项目、差异、运维与发布文档
打开看板.bat       Windows 双击一键打开
停止看板.bat       Windows 双击停止服务
开启保活.bat       Windows 双击开启计划任务保活
关闭保活.bat       Windows 双击关闭保活
安装技能.bat       Windows 双击安装为原生技能
```

`upstream/` 有 215 个源文件（另有一份 `LICENSE`），按“相对路径 + 文件内容”计算的树哈希是 `b4ced60c24144a77efa177c398ca5a892eb4cfe69b0844a2e195dc0f2f892b20`。源项目与已安装技能的该值应一致，核验方法见 [PUBLISHING.md](./docs/PUBLISHING.md)。

## 上游与许可

对外产品名是“上下文”。`bdy-context` 只作为内部技能名、目录名和命令名保留。版本号跟随上游 v0.87.1，不另起版本线。上游 dsh-context 版权归 bowenliang123，采用 Apache-2.0；本适配版同样采用 Apache-2.0，版权归 yushichadao（2026），改动与署名见 [NOTICE.md](./NOTICE.md)。

本项目只复用上游的文档结构和提问式卡片说明，不照搬上游 README 中的官方推荐、排名或第三方背书表述。

## 文档

- [UPSTREAM.md](./docs/UPSTREAM.md)：上游身份、许可与署名义务。
- [PROJECT.md](./docs/PROJECT.md)：本项目定位、能力、运行方式与许可。
- [DIFFERENCES.md](./docs/DIFFERENCES.md)：dsh 原版与 bdy 适配版的差异与已知限制。
- [EDGE-CASES.md](./docs/EDGE-CASES.md)：所有边界情况、触发原因、解决方案与不承诺项的总表。
- [OPERATIONS.md](./docs/OPERATIONS.md)：启动、保活、停止、排错与凭证优先级。
- [PUBLISHING.md](./docs/PUBLISHING.md)：GitHub 发布前的检查清单。
- [SECURITY.md](./SECURITY.md) / [CONTRIBUTING.md](./CONTRIBUTING.md) / [COMPLIANCE.md](./COMPLIANCE.md)：安全隐私、贡献约定与合规红线。

## 参与

欢迎在 GitHub 提交 issue 和 pull request：https://github.com/yushichadao/bdy-context
