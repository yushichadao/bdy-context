# 上下文（bdy-context）

[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

适用于 Windows 上 WorkBuddy / CodeBuddy 的上下文洞察插件。它把本机会话转成可读的上下文面板，回答一个问题：你的 Agent 正在携带什么、它如何获得这些内容、它如何使用这些内容。

这是 dsh-context移植版，原作者 bowenliang123，由 yushichadao 维护。看板复用上游的 Context、Fleet 与洞察界面，数据源换成 WorkBuddy / CodeBuddy 在本机生成的 JSONL 会话；不需要 DeepSeek Harness，不需要联网安装 Node 或前端依赖。

> 只适配 Windows 桌面上的 WorkBuddy / CodeBuddy。它不是 dsh-context 的官方版本，也不表示获得上游背书。

## 它解决什么

- **上下文洞察** — 跨会话查看上下文组成、Token 用量、上下文窗口占用与趋势，知道哪些内容进了模型窗口。
- **Context 标签页** — 统计、环形图、堆叠条、时间线、事件、上下文浏览器、文件活动与命令执行，逐项看一次请求由什么组成。
- **Fleet 标签页** — 把当前 Agent、父级和每个子 Agent 放在同一张家族图里，查看编队协作与跨 Agent 消息。
- **洞察页** — 汇总上下文趋势、步骤与轮次、总量与增量，并从总览回到具体会话。
- **两种入口** — 让 AI 通过技能打开，或双击 `打开看板.bat`；两种方式都走同一条本地服务链路。

## 快速开始

发布包是绿色免安装版。目标机器不需要 Node、npm、Python，也不需要 `node_modules`。首次运行必须采集本机数据：发布包只带空桩数据，不带任何人的会话正文。

1. 让 AI 打开：把目录放到 WorkBuddy / CodeBuddy 的 skills 目录，然后说“打开上下文看板”。AI 按 `SKILL.md` 的标准入口执行 `open`。
2. 手动打开：Windows 下双击 `打开看板.bat`。

等价命令如下，`SKILL_DIR` 是技能根目录：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 输出：上下文看板已就绪：http://127.0.0.1:4178/
```

`open` 在缺少本机快照时先采集，再后台起服务并打开浏览器；已有本机快照会直接复用，服务运行期间按 transcript 变化做增量刷新。端口被占用时自动换空闲端口，上一次服务仍健康时直接复用。`stop` 只停服务，下次 `open` 自动恢复。

## 看板里有什么

| 卡片 | 解答的问题 |
| --- | --- |
| 上下文统计 / Token 统计 | 这轮对话用了多少上下文，系统提示词、工具定义、用户消息、注入上下文、助手回复和工具结果分别占多少。 |
| 当前上下文 | 此刻模型窗口里有什么，彩色堆叠条按完整窗口显示各项占用。 |
| 上下文时间线 | 每个请求让窗口增长了多少，压缩、剪枝、技能注入与模型切换发生在哪一步。 |
| 上下文浏览器 | 任意一步的原文是什么，工具参数、工具结果与助手回复能否展开核对。 |
| 文件活动 / 命令执行 | Agent 读写搜索了哪些文件，执行了哪些命令，结果如何。 |
| 编队 | 子 Agent 在家族里处于什么位置，彼此之间传了什么消息和任务。 |
| 洞察 | 多个会话合在一起看，上下文如何随时间变化，哪类内容占得多。 |

服务商报告的 prompt / output 数值作为 Actual 单独显示；组成项是按上游语义从 transcript 重建的估算值，两者不混用。积分余额取不到时显示不可用，不编造数字。

## 会话与积分

会话标题用 transcript 的真实 `aiTitle`，路径用会话真实 `cwd`，Windows 反斜杠保持完整。默认收集最近 365 天、最多 600 个会话。子 Agent 不单独列为会话，但在父会话时间线、统计和编队视图里完整保留。

积分分两部分：

历史消耗来自 `~/.workbuddy/workbuddy.db` 的 `session_usage.credit_json`，按 `conversationRequestId` 精确归属到每一次模型请求，全时段累计，不依赖登录。

账户余额来自 workbuddy.cn 真实接口 `POST /billing/meter/get-user-resource-summary`。`loadCredits()` 的实际优先级以代码为准：

1. `WORKBUDDY_CREDITS_JSON`：直接给出积分明细 JSON，最高优先级，跳过接口调用。
2. 桌面应用登录态（默认、全自动，Windows）：随包内置的 `bin/lib/live-credits.exe` 从正在运行的 WorkBuddy 进程内存里读取当前账号的 access token，用它调用真实接口。每台电脑读自己桌面应用里登录的账号，无需手动配置；token 只用于本次请求、不落盘、随桌面应用自动刷新。
3. 显式凭证调接口：`WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`（Bearer，企业账号可加 `WORKBUDDY_ENTERPRISE_ID`）或 `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`。
4. 已保存的真实 API 快照 `app/data/credits.json`：仅 `api:` 来源且 `balanceKnown:true` 才采用。
5. 本地 `workbuddy.db` 的真实消耗，余额标记为不可用。
6. 无任何数据时 `origin:'unavailable'`，提示到已登录的积分页核对。

可用 `WORKBUDDY_ENDPOINT` 覆盖接口地址；设置 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 可关闭进程内存 token 与浏览器 Cookie 自动读取。完整说明见 `docs/OPERATIONS.md`。

## 开机保活

保活是技能自带能力，不依赖系统计划任务或额外安装器。开启后，Windows 登录时自动拉起巡检进程；它每分钟检查服务，服务被强杀或崩溃后自动重启。

```bash
# 开启：写登录启动项 + 立即启动巡检
node bin/cli.mjs keepalive on

# 查看状态（启动项 / 巡检 / 服务 / 端口）
node bin/cli.mjs keepalive status

# 关闭：移除启动项并停掉巡检与服务
node bin/cli.mjs keepalive off
```

Windows 下也可双击 `开启保活.bat` / `关闭保活.bat`。启动项写在当前用户“启动”文件夹的 `bdy-context-keepalive.cmd`；技能被宿主 UI 删除时，启动器和巡检会自清理，不留残留。`install` 会自动开启保活，`uninstall` 会自动清除。`stop` 只停止当前服务，保留开机保活；`keepalive off` 才是彻底关掉。

## 其它命令

```bash
# 前台服务（排错或 IDE 内置预览）
node bin/cli.mjs serve --port 4178 --days 365 --limit 600

# 只生成数据 + 构建静态产物
node bin/cli.mjs all --days 365 --limit 600

# 安装为两个宿主的原生技能
node bin/cli.mjs install --target both
```

安装后，WorkBuddy 可通过技能列表里的 `bdy-context`（显示名“上下文”）触发；CodeBuddy Code 可用 `/bdy-context`。前端源码改动后才需要 `npm install && npm run build`；日常使用不需要 `node_modules`。

## 数据与隐私

会话、文件、命令和凭据都只在本机解析与展示，不上传。唯一出站请求是积分余额的只读查询。发布包不得携带真实会话、积分明细、Cookie、Token 或浏览器数据库；`.gitignore` 已排除这些数据与运行态文件，打绿色包时也必须按同一清单排除。详细说明见 `SECURITY.md` 与 `COMPLIANCE.md`。

## 目录

```
upstream/          上游源码与 CSS，原样保留，不修改
shims/             私有依赖替身
app/               宿主外壳、数据注入、路由应答、主题变量
adapters/          WorkBuddy / CodeBuddy 各自的原生技能与命令
bin/               收集器、CLI、内置 Node 运行时（bin/runtime/）
dist/web/          预构建看板
打开看板.bat       Windows 双击一键打开
停止看板.bat       Windows 双击停止服务
开启保活.bat       Windows 双击开启开机自启 + 常驻巡检
关闭保活.bat       Windows 双击关闭保活
安装技能.bat       Windows 双击安装为原生技能
```

`upstream/` 共 215 个源文件，按“相对路径 + 文件内容”的树哈希为 `c11c276e319474c9f11a478263c197de4e0fe19e197555b95594289583788828`。源项目与已安装技能目录的该值应保持一致。

## 命名与上游

本看板对外产品名是“上下文”，是 dsh-context移植版，原作者 bowenliang123，由 yushichadao 维护。`bdy-context` 只作为内部技能名、目录名和命令名保留，保证已有路径与调用方式不失效。

版本号与原项目保持一致，界面里的“上下文 (v0.87.1)”表示跟随上游版本，不是另起一套版本线。上游 dsh-context 版权归 bowenliang123，采用 Apache-2.0 协议。上游文件见 `upstream/`，许可证见 `upstream/LICENSE`，本适配版改动说明见 `NOTICE.md`。插件信息卡与设置弹窗中都能看到原作者信息。

上游 README 用于介绍 DeepSeek Harness 插件的写法不直接照搬；本项目只复用它的文档结构和提问式卡片说明，不复用其中的官方推荐、排名或第三方背书表述。

## 文档

- `docs/UPSTREAM.md`：源项目 dsh-context 的身份、许可与署名义务。
- `docs/PROJECT.md`：本项目的定位、能力、运行方式与许可。
- `docs/DIFFERENCES.md`：dsh 原版与 bdy 适配版的逐维度差异与已知限制。
- `docs/OPERATIONS.md`：启动方式、鲁棒性机制、停止方式与日常用法。
- `docs/PUBLISHING.md`：GitHub 公开发布前的检查清单与本次清点结果。
- `SECURITY.md` / `CONTRIBUTING.md` / `COMPLIANCE.md`：安全隐私说明、贡献约定与合规红线。

## 喜欢它？

如果“上下文”帮你看到 Agent 正在携带什么，欢迎在 [GitHub](https://github.com/yushichadao/bdy-context) 点亮星标，也欢迎提交 issue / PR。

## 协议

本项目按 Apache License 2.0 发布，版权归 yushichadao（2026），全文见 `LICENSE`。上游 dsh-context v0.87.1 同为 Apache-2.0，版权归 bowenliang123，原文见 `upstream/LICENSE`；本适配版本的改动与署名见 `NOTICE.md`，上游与本项目的关系见 `docs/UPSTREAM.md`。
