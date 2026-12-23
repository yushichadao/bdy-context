---
name: bdy-context
version: 0.99.0
display_name: 上下文看板
display_name_en: Context Dashboard
description: dsh-context 项目移植版的 WorkBuddy / WorkBuddy Code 上下文看板。把两端任意目录下的 JSONL 会话转成上游 Context 面板：上下文统计、Token 环形图、当前上下文堆叠条、上下文趋势、上下文浏览器、文件活动、命令执行、编队与洞察。看板内可切换显示两者 / 仅 WorkBuddy / 仅 WorkBuddy Code。用户提到上下文洞察、Token 花在哪里、上下文趋势、bdy-context、上下文看板、/bdy-context 时使用。
description_zh: "上下文看板（bdy-context）。把 WorkBuddy 与 WorkBuddy Code 的 JSONL 会话转成 dsh-context 移植版面板：上下文统计、Token 环形图、当前占用堆叠条、趋势、上下文浏览器、文件与命令活动、编队与洞察。绿色免安装：自带 Node 运行时、采集器和预构建看板，无需 Node/npm/Python，首次打开自动采集，数据不出本机；运行环境缺失时安装脚本自动下载。积分走官方接口，按当前登录用户跨机独立读取，未登录时降级。子代理不单列项目，消息保留在父项目。产品名“上下文看板”，界面八语；bdy-context 保留为技能名与命令名。原作者 bowenliang123（Apache-2.0），署名见插件设置与 NOTICE.md。用户提到上下文洞察、Token 花在哪里、上下文趋势、bdy-context、打开看板时使用。"
description_en: "Context dashboard (bdy-context): converts local WorkBuddy and WorkBuddy Code JSONL sessions into a dashboard ported from dsh-context - context stats, token ring, current-context bar, trends, browser, file and command activity, fleet and insights. Portable edition: bundles Node, collector and prebuilt UI; no Node/npm/Python needed; first open auto-collects local data; nothing leaves the machine; missing runtime is installed automatically by the setup script. Credits come from the official API per logged-in user, isolated across machines, with logged-out fallback. Subagents stay in the parent project. Product name is Context Dashboard; bdy-context remains the skill and command name. Original author: bowenliang123 (Apache-2.0), credited in plugin settings and NOTICE.md. Use for context insights, token usage, trends, activity, bdy-context, or opening the dashboard."
agent_created: true
---

# 上下文（WorkBuddy / WorkBuddy Code 通用版，绿色开箱版）

对外产品名是“上下文”，是 dsh-context 项目移植版，原作者 bowenliang123（Apache-2.0），由 yushichadao 维护。`bdy-context` 只作为内部技能名和命令名保留。上游文件在 `upstream/` 中保持原样，界面差异由构建期 transform、宿主外壳和数据源适配实现。原作者信息在插件设置弹窗与 NOTICE.md 中可见。

技能市场包只有两层目录、体积在 3MB 以内，里面放的是安装器：SKILL.md、安装脚本、元数据和图标。首次使用前由安装脚本从官方发布包下载完整的 0.90.0 看板（约 55MB）并解压到位；已经装好的会直接跳过。装好之后，对方机器不需要装 Node、不需要 npm install、不需要构建。

## 何时使用

- 用户说“打开上下文看板”“生成上下文可视化”“看看 Token 花在哪”“查看上下文面板”“把看板打开给我看”。
- 用户要图表而不是文字报告。
- 用户要看工具、文件、命令、子 Agent 编队与上下文时间线的消耗分布。

## 交付形态（优先遵从用户指令）

用户明确指定了交付文件或目录时（例如“把完整回应写成 Markdown 保存到 ./output/ 下”），以用户指定为准：把结论、数据摘要和入口写进该文件，回复里只做简短确认。没有指定文件时，才按默认在回复里给出看板入口、会话数、请求数与关键结论；图表让用户直接看页面，不在回复里堆明细。

用户要求先读某个日志（例如 `install-selftest.log`）时，先读日志原文再回答：结论先行、篇幅简短、数字带单位。失败原因只按日志事实说明（例如下载 0 字节、网络不可达），不要猜测或补写日志里没有的内容。

用户指令与下面默认流程冲突时，优先满足用户指令。安装和打开看板只是获取数据和展示的手段，不是交付目的；任何一步失败或中断，都要继续完成用户指定的交付，并在交付物里如实说明哪一步失败。

## 首次使用：自动安装运行环境（只做一次）

市场上传包限制 3MB 且只允许两级目录，完整看板和运行时不能随包上传。AI 先自检：`<技能目录>/bin/runtime/node.exe` 和 `<技能目录>/dist/web/assets` 已经齐全就直接跳过安装，不要重复下载约 55MB 的发布包。

在 PowerShell 工具里直接执行安装脚本，不要从 bash 调 `powershell.exe`（会被安全策略拒绝）：

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
& "<技能目录>\install-env.ps1"
```

若执行策略仍拦住脚本，再用 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "<技能目录>\install-env.ps1"`；这些绕过只在当前进程生效，不要修改机器级策略。`<技能目录>` 就是本 SKILL.md 所在目录（即 `SKILL_DIR`）。用户也可以双击技能根目录的 `安装环境.bat`。脚本本身不需要 Node。若本机已有发布包 zip，可加 `-LocalZip "<zip 路径>"` 离线安装。

脚本先检查 `bin/runtime/node.exe` 与 `dist/web/assets` 是否齐全；齐全就立即返回，不下载、不改动任何文件。缺失时从 GitHub Release 下载 0.90.0 绿色包（约 55MB），校验 SHA-256 后解压到技能目录，自动剥掉压缩包顶层目录；再把包内自带的 `assets.zip` 展开到 `dist/web/assets`，补上绿色包里被 gitignore 排除的预构建看板。安装器自身的文件（SKILL.md、安装脚本、元数据、图标、assets.zip）不会被覆盖，会话数据与本机配置也不受影响。GitHub 不可达时自动切换到官网镜像。

用户提到上次失败或自检日志时，先读用户指定的日志文件（例如 `install-selftest.log`），按日志里的原始错误说明原因，再决定是否重装。安装失败时不要卡在重试：继续按下面的“open 失败时的数据降级”完成交付，并如实写明安装失败。

## 标准流程（一条命令打开）

这是默认方式。命令会自动采集本机最新数据、在后台启动本地服务、打开系统默认浏览器，然后立即返回地址。内置 Node 运行时，无需任何外部环境。

默认先执行这一条命令；首次采集已包含在内，不要在会话里单独跑 `collect`。但这条命令不是唯一路径：如果它中断、超时或没有返回地址，不要反复重试或停在原处，直接按下面的“open 失败时的数据降级”完成用户要求的交付。停服务、保活、排错按下面的固定子命令执行。

程序自动跟随产品保存的目录：运行时环境变量 `WORKBUDDY_CONFIG_DIR` / `CODEBUDDY_CONFIG_DIR`、`app-config.json` 的 `defaultWorkspacePath`、会话库 cwd，改过配置后的旧目录由本机 `.bdy-roots.json` 记忆。不要在会话里手工推算这些路径。装技能前就已改走且产品不留痕的旧目录，程序无法恢复；只有用户明确给出路径时，才写 `session-roots.txt` 或追加 `--roots`，不要让 AI 猜目录、不要全盘搜索、不要复制会话正文。输出文件走 transcript 里的绝对路径，不需要配置输出目录。

技能根目录记为 `SKILL_DIR`（本 SKILL.md 所在目录）。执行：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

本项目只适配 Windows。始终用内置 `bin/runtime/node.exe`，不要换成系统 `node`，这样不依赖对方机器的 PATH。

如果 AI 无法确定 SKILL_DIR，用本 SKILL.md 的绝对路径向上取它的父目录。命令输出里的 `http://127.0.0.1:<端口>/` 就是看板地址。默认端口 4178 被占用时自动换可用端口；上一次的服务还活着就直接复用，不会重复启动。

Windows 用户也可以直接双击技能根目录的 `打开看板.bat`；它用内置 Node 做同样的事。

- 停服务：`"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" stop`，或双击 `停止看板.bat`。
- IDE 内置预览：用下面的 `serve` 前台方式拿到地址后展示。

用户提到“开机自启”“保活”“别老是要我手动打开”“重启电脑后还能看”“服务挂了自动恢复”时，用保活子命令：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" keepalive on      # 开启登录自启 + 常驻巡检
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" status           # 只读查服务 / 保活 / 数据 / 端口，不采集
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" keepalive off     # 彻底关闭保活
```

保活随技能走：Windows 登录时由计划任务 `bdy-context-keepalive` 拉起隐藏巡检，不挂在终端或 AI 会话的进程树上；每分钟检查服务，挂了自动重启，并按代码版本自愈。旧的“启动”文件夹启动项会被自动退役。计划任务注册依赖当前用户权限；注册失败时 CLI 会打印原因，看板仍可手动打开。`stop` 只停当前服务、保留计划任务；`keepalive off` 才彻底关掉。Windows 下也可双击 `开启保活.bat` / `关闭保活.bat`。非 Windows 平台不支持登录自启。

## 可选：前台服务 / 静态构建

需要实时刷新且想自己管理进程时，用前台服务（页面每 10 秒读一次快照，服务端最多每 60 秒重新采一次 transcript）：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" serve --port 4178 --days 365 --limit 600
```

只重新生成数据（无需构建，dist 已预构建）：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" collect --days 365 --limit 600
```

## open 失败时的数据降级

`open` 正常会立即返回，但沙箱或受限环境里可能中断且没有任何输出。遇到这种情况不要把它当作任务失败，按下面顺序继续：

1. 只读检查：`"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" status`，拿到服务状态、端口、数据生成时间和会话数。
2. 直接从已有快照取数：快照在 `<技能目录>/app/data/live-index.json`。会话数是 `sessions` 数组长度，请求数是所有 `sessions[].requests` 数组长度之和；`sessions[].contextUsage` 和 `credits` 字段可支撑 Token 与积分结论。用内置 Node 读取，不需要 Python：

```bash
"$SKILL_DIR/bin/runtime/node.exe" -e "const d=require(process.argv[1]);const s=d.sessions||[];console.log(JSON.stringify({sessions:s.length,requests:s.reduce((n,x)=>n+(x.requests||[]).length,0),generatedAt:d.meta&&d.meta.generatedAt}))" "$SKILL_DIR/app/data/live-index.json"
```

3. 快照不存在或为空时，如实写“当前没有可用采集数据”，不要编造会话数、请求数或结论；可以再尝试 `collect`，但不要让它阻塞交付。
4. 用户只要文字交付、不要求看板时，直接用快照写文件，不必强求打开页面。

默认在回复中给出看板入口、会话数、请求数与关键结论；用户指定了交付文件时，以“交付形态”一节为准写入文件。图表让用户直接看页面，不要在回复里堆文字。

## 界面

顶部有会话选择、上下文、编队、洞察、主题切换和插件设置。插件设置中可查看原作者、协议、数据源、积分和实时同步状态。子 Agent 请求已并入父会话，不再单列成会话。

## 参数

- `--days N`：最近 N 天，默认 365。
- `--limit N`：最多 N 个会话，默认 600。
- `--session ID`：只看指定会话。
- `--project PATH`：只看指定项目。
- `--max-steps N`：每个会话最多请求数，默认 400。
- `--port N`：服务端口，默认 4178（被占用时 `open` 自动改用空闲端口）。
- 子命令：`open`（一键打开，默认）、`status`（只读检查，不采集、不写文件）、`stop`（停止后台服务）、`keepalive`（开机保活 on/off/status）、`serve`（前台服务）、`collect`（采集）、`install`（安装为原生技能）。未知命令会报错退出，不会隐式触发采集。

## 绿色与边界

- 零依赖：运行环境由上面的安装脚本一次性补齐内置 `bin/runtime/node.exe`（Node 22，许可证见 `bin/runtime/NODE-LICENSE`）与 Python 运行时；采集器只用 Node 内置模块，看板 `dist/web/` 已预构建。补齐后对方机器不需要 Node/npm/Python。
- 首次采集：随包数据是空桩；第一次 `open` 会自动采集对方本机的 WorkBuddy / WorkBuddy Code 会话与积分，写入技能目录后即时显示，不上传。
- 可移植：所有路径相对技能自身计算，不依赖当前工作目录。整个目录复制到任意位置都能跑。
- 服务以 detached 后台进程运行，`open` 会立即返回；状态写在技能根目录的 `.bdy-server.json`，`stop` 用于清理。
- 上游 UI 与 CSS 不允许改动；需要调整时改 `app/shell.css` 或 `app/host-vars.css`，不要动 `upstream/`。
- 原版 POST 路由由 `app/api-shim.js` 在页面内应答；本地运行时另由 `bin/cli.mjs` 提供 live、collect、ping、media、detail 路由，静态预览只依赖快照。
- 上游许可证见 `upstream/LICENSE`，改动与署名见 `NOTICE.md`。
