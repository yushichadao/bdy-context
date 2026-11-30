---
name: bdy-context
version: 0.89.0
display_name: 上下文看板
display_name_en: Context Dashboard
description: dsh-context 项目移植版的 WorkBuddy / CodeBuddy 上下文看板。把两端任意目录下的 JSONL 会话转成上游 Context 面板：上下文统计、Token 环形图、当前上下文堆叠条、上下文趋势、上下文浏览器、文件活动、命令执行、编队与洞察。看板内可切换显示两者 / 仅 WorkBuddy / 仅 CodeBuddy。用户提到上下文洞察、Token 花在哪里、上下文趋势、bdy-context、上下文看板、/bdy-context 时使用。
description_zh: "上下文看板（bdy-context）。把 WorkBuddy 与 CodeBuddy 的本地 JSONL 会话转成 dsh-context 项目移植版的 Context 面板：上下文统计、Token 环形图、当前上下文堆叠条、上下文趋势、上下文浏览器、文件活动、命令执行、编队与洞察。绿色免安装版，技能自带 Node 运行时、采集器与预构建看板，对方机器不需要装 Node、npm 或 Python，解压即用，首次打开自动采集本机会话与积分，数据不出本机。积分通过官方接口自动读取当前登录用户的余额与消耗，跨电脑各取各的，未登录时按原版降级。子代理不单独列为项目，但项目内子代理消息完整保留。对外产品名是“上下文看板”，界面按八种语言显示对应翻译；bdy-context 是代号，任何语言下都保留英文，用作技能名、目录名与命令名；UI 是 dsh-context 项目移植版，原作者 bowenliang123（Apache-2.0），原作者信息在插件设置弹窗与 NOTICE.md 中可见。用户提到上下文洞察、上下文占用、Token 花在哪里、会话增长趋势、工具/文件活动、Agent 家族、bdy-context、上下文看板、打开上下文面板时使用。"
description_en: "Context dashboard (bdy-context): converts local WorkBuddy and CodeBuddy JSONL sessions into a dashboard ported from the dsh-context project — context statistics, token ring chart, current-context stacked bar, context trends, context browser, file activity, command execution, fleet and insights. Green portable edition: bundles its own Node runtime, collector and prebuilt dashboard, so the target machine needs no Node, npm or Python; extract and run, with first open auto-collecting local sessions and credits and data never leaving the machine. Credits come from the official API for the currently logged-in user with per-machine isolation and graceful fallback when logged out. Subagents are not listed as separate projects, but their messages are fully preserved inside the parent project. The product name is Context; bdy-context remains the internal skill and command name. The UI is a port of bowenliang123's dsh-context project (Apache-2.0); original author credit appears in the plugin settings dialog and NOTICE.md. Use when the user asks for context insights, context usage, where tokens are spent, session growth trends, tool/file activity, agent families, bdy-context, context dashboard, or opening the context panel."
agent_created: true
---

# 上下文（WorkBuddy / CodeBuddy 通用版，绿色开箱版）

对外产品名是“上下文”，是 dsh-context 项目移植版，原作者 bowenliang123（Apache-2.0），由 yushichadao 维护。`bdy-context` 只作为内部技能名和命令名保留。上游文件在 `upstream/` 中保持原样，界面差异由构建期 transform、宿主外壳和数据源适配实现。原作者信息在插件设置弹窗与 NOTICE.md 中可见。

这是绿色免安装版：技能自带 Node 运行时、采集器和预构建看板。对方机器上不需要装 Node、不需要 npm install、不需要构建。

## 何时使用

- 用户说“打开上下文看板”“生成上下文可视化”“看看 Token 花在哪”“查看上下文面板”“把看板打开给我看”。
- 用户要图表而不是文字报告。
- 用户要看工具、文件、命令、子 Agent 编队与上下文时间线的消耗分布。

## 标准流程（一条命令打开）

这是默认方式。命令会自动采集本机最新数据、在后台启动本地服务、打开系统默认浏览器，然后立即返回地址。内置 Node 运行时，无需任何外部环境。

AI 只需执行这一条命令。首次采集已包含在内，不要在会话里单独跑 `collect`，不要自行拼命令，也不要改动插件信息或插件说明；停服务、保活、排错都按下面的固定子命令执行。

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

回复中给出看板入口、会话数、请求数与关键结论。图表让用户直接看页面，不要在回复里堆文字。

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

- 零依赖：内置 `bin/runtime/node.exe`（Node 22，随包附带许可证 `bin/runtime/NODE-LICENSE`），采集器只用 Node 内置模块，看板 `dist/web/` 已预构建。对方机器不需要 Node/npm/Python。
- 首次采集：随包数据是空桩；第一次 `open` 会自动采集对方本机的 WorkBuddy / CodeBuddy 会话与积分，写入技能目录后即时显示，不上传。
- 可移植：所有路径相对技能自身计算，不依赖当前工作目录。整个目录复制到任意位置都能跑。
- 服务以 detached 后台进程运行，`open` 会立即返回；状态写在技能根目录的 `.bdy-server.json`，`stop` 用于清理。
- 上游 UI 与 CSS 不允许改动；需要调整时改 `app/shell.css` 或 `app/host-vars.css`，不要动 `upstream/`。
- 原版 POST 路由由 `app/api-shim.js` 在页面内应答；本地运行时另由 `bin/cli.mjs` 提供 live、collect、ping、media、detail 路由，静态预览只依赖快照。
- 上游许可证见 `upstream/LICENSE`，改动与署名见 `NOTICE.md`。
