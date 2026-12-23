---
name: bdy-context
description: dsh-context 项目移植版的 WorkBuddy Code 上下文看板。把当前项目与近期的 WorkBuddy / WorkBuddy Code JSONL 会话转成上游 Context 面板：上下文统计、Token 环形图、当前上下文堆叠条、上下文趋势、上下文浏览器、文件活动、命令执行、编队与洞察。用户提到上下文洞察、Token 花在哪里、上下文趋势、bdy-context、上下文看板、/bdy-context 时使用。
---

# 上下文看板（WorkBuddy Code 原生版，绿色开箱版）

对外产品名是“上下文看板”，界面按八种语言显示对应翻译，是 dsh-context 项目移植版，原作者 bowenliang123（Apache-2.0），由 yushichadao 维护。`bdy-context` 是代号，任何语言下都保留英文，用作技能名和命令名。上游文件在 `upstream/` 中保持原样，界面差异由构建期 transform、宿主外壳和数据源适配实现。原作者信息在插件设置弹窗与 NOTICE.md 中可见。

这是绿色免安装版：技能自带 Node 运行时、采集器和预构建看板。对方机器上不需要装 Node、不需要 npm install、不需要构建。

## 何时使用

- 用户要看上下文构成的图表，而不是文字报告。
- 用户问 Token 花在哪里、缓存命中、上下文增长趋势。
- 用户要说“查看上下文面板”“打开上下文看板”。
- 用户要看工具调用、文件读写、命令执行、子 Agent 编队和上下文时间线。
- 用户输入 `/bdy-context`。

## 标准流程（一条命令打开）

这是默认方式。命令自动采集本机最新数据、在后台启动本地服务、打开系统默认浏览器，然后立即返回地址。内置 Node 运行时，无需任何外部环境。

AI 只需执行这一条命令。首次采集已包含在内，不要在会话里单独跑 `collect`，不要自行拼命令，也不要改动插件信息或插件说明；停服务、保活、排错都按下面的固定子命令执行。

程序自动跟随产品保存的目录：运行时环境变量 `WORKBUDDY_CONFIG_DIR` / `CODEBUDDY_CONFIG_DIR`、`app-config.json` 的 `defaultWorkspacePath`、会话库 cwd，改过配置后的旧目录由本机 `.bdy-roots.json` 记忆。不要在会话里手工推算这些路径。装技能前就已改走且产品不留痕的旧目录，程序无法恢复；只有用户明确给出路径时，才写 `session-roots.txt` 或追加 `--roots`，不要让 AI 猜目录、不要全盘搜索、不要复制会话正文。输出文件走 transcript 里的绝对路径，不需要配置输出目录。

技能根目录记为 `$CODEBUDDY_SKILL_DIR`（本 SKILL.md 所在目录）。若该变量未替换，用本 SKILL.md 所在目录的绝对路径。执行：

```bash
"$CODEBUDDY_SKILL_DIR/bin/runtime/node.exe" "$CODEBUDDY_SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

本项目只适配 Windows，始终用内置 `bin/runtime/node.exe`，不要换成系统 `node`。命令输出里的 `http://127.0.0.1:<端口>/` 即看板地址；默认端口 4178 被占用时会自动换空闲端口，上一次的服务还活着时会直接复用。停服务用 `stop` 子命令。用户提到“开机自启”“保活”“重启后自动恢复”时用 `keepalive on/off/status`：Windows 登录时由计划任务 `bdy-context-keepalive` 拉起隐藏巡检，每分钟检查服务、挂了自动重启并做代码版本自愈；`stop` 只停当前服务，`keepalive off` 才彻底关闭。计划任务注册依赖当前用户权限，失败时 CLI 打印原因，手动 `open` 不受影响。

## 可选：前台服务 / 静态构建

需要在 IDE 内置预览或自己管理进程时，用前台服务（地址 `http://127.0.0.1:4178/`，每 10 秒读一次快照，最多每 60 秒重新采一次 transcript）：

```bash
"$CODEBUDDY_SKILL_DIR/bin/runtime/node.exe" "$CODEBUDDY_SKILL_DIR/bin/cli.mjs" serve --port 4178 --days 365 --limit 600
```

只重新采集数据（无需构建，dist 已预构建）：`"$CODEBUDDY_SKILL_DIR/bin/runtime/node.exe" "$CODEBUDDY_SKILL_DIR/bin/cli.mjs" collect --days 365 --limit 600`。

回复里给出看板入口、扫描到的会话数与请求数，以及关键结论。

## 界面

顶部有会话选择、上下文、编队、洞察、主题切换和插件设置。插件设置中可查看原作者、协议、数据源、积分和实时同步状态。子 Agent 请求已并入父会话，不再单列成会话。

## 参数

- `--days N`：最近 N 天，默认 365。
- `--limit N`：最多 N 个会话，默认 600。
- `--session ID`：只看指定会话。
- `--project PATH`：只看指定项目。
- `--max-steps N`：每个会话最多请求数，默认 400。
- `--port N`：服务端口，默认 4178（被占用时 `open` 自动改用空闲端口）。
- 子命令：`open`（一键打开，默认）、`status`（只读检查，不采集、不写文件）、`stop`（停止后台服务）、`keepalive`（开机保活 on/off/status）、`serve`（前台服务）、`collect`（采集）、`install`（安装为原生技能）、`uninstall`（卸载并清理全部残留）。未知命令会报错退出，不会隐式触发采集。

## 绿色与边界

- 零依赖：内置 `bin/runtime/node.exe`（Node 22，许可证见 `bin/runtime/NODE-LICENSE`），采集器只用 Node 内置模块，看板 `dist/web/` 已预构建。对方机器不需要 Node/npm/Python。
- 首次采集：随包数据是空桩；第一次 `open` 会自动采集对方本机会话与积分，写入技能目录后即时显示，不上传。
- 可移植：所有路径相对技能自身计算，不依赖当前工作目录。
- 服务以 detached 后台进程运行，`open` 会立即返回；状态写在技能根目录的 `.bdy-server.json`，`stop` 用于清理。
- `open` 会启动 detached 本地服务并立即返回；保活由 Windows 计划任务 `bdy-context-keepalive` 承担，登录时隐藏拉起巡检，每分钟检查服务，挂了自动重启并按代码版本自愈。`stop` 只停当前服务，保留计划任务；`keepalive off` 才彻底关闭。计划任务注册依赖当前用户权限，失败时 CLI 会打印原因，手动 `open` 不受影响。采集带 byteOffset 断点续传，中断后只补读新增内容。
- 卸载用 `uninstall`：停服务与守护进程、清状态文件、采集临时文件、已安装副本与命令，不留残留；分析缓存刻意保留。
- 分析缓存放在技能目录外的 `~/.workbuddy/cache/bdy-context-analysis-v2`，删除或卸载技能都不会删它；重建很贵，留着是为了重装或反悔时直接复用，不用重新解析每个会话。若确实要清空缓存，手动删除该目录即可。
- 用户直接从界面删除技能也不会留后台垃圾：守护进程每轮检测技能主体是否还在，一旦被删就自行杀掉服务、清掉技能目录外的命令与链接并退出；缓存不受影响。
- 上游 UI 与 CSS 不允许改动；需要调整时改 `app/shell.css` 或 `app/host-vars.css`，不要动 `upstream/`。
- 原版 POST 路由由 `app/api-shim.js` 在页面内应答；本地运行时另由 `bin/cli.mjs` 提供 live、collect、ping、media、detail 路由，静态预览只依赖快照。
- 上游许可证见 `upstream/LICENSE`，改动与署名见 `NOTICE.md`。
