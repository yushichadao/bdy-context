# 启动、停止、鲁棒性与用法

本文按实际代码描述 `bdy-context` 的运行机制，面向部署者与日常使用者。产品界面的功能说明见 `README.md`，与 dsh 原版的差异见 [DIFFERENCES.md](./DIFFERENCES.md)。

## 一、启动方式

### 默认：一键 `open`

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

Windows 可直接双击 `打开看板.bat`。本项目只适配 Windows 上的 WorkBuddy / CodeBuddy，非 Windows 不在支持范围。`open` 完成以下动作后立即返回，输出地址形如 `http://127.0.0.1:4178/`：

1. 删除 `.bdy-stopped`，清除上次 `stop` 留下的停止意图。
2. 仅在缺少 `app/data/live-index.json` 或 `dist/web/index.html` 时，同步执行一次采集与构建；已有预构建产物则不重建。发布包必须只带空桩数据，否则首次打开会复用随包快照，不会采集新机器的会话。
3. 复用判定：状态文件里的端口一致、记录的 pid 仍存活、且该端口 `/ping` 返回 `service==='bdy-context'`，三者同时满足就直接开浏览器并返回。已有本机快照同样直接复用，增量刷新由服务端监听 transcript 触发。
4. 否则由操作系统分配一个空闲端口，以 detached 方式拉起 `_serve-daemon`，`stdio:'ignore'` + `unref()`。
5. 8 秒内每 200ms 探活；超时会提示改用 `serve --port` 查看错误。
6. 写入 `.bdy-server.json`，打开系统默认浏览器（Windows 用 `explorer.exe` 规避 shell builtin 问题），并确保守护进程在运行。

### 其它启动命令

| 命令 | 行为 |
| --- | --- |
| `serve --port 4178` | 前台服务，阻塞运行；仅在首次无数据时采集，之后直接服务既有快照。适合 IDE 内置预览与排错。 |
| `collect` | 只采集数据，不启动服务、不构建。 |
| `build` | 只重新构建前端到 `dist/web`。 |
| `all`（默认，无参数时） | 采集 + 构建 + 输出静态 `index.html` 路径。 |
| `install --target both\|workbuddy\|codebuddy\|project` | 安装为 WorkBuddy / CodeBuddy 原生技能；`both` 为用户主目录（默认），`project` 为当前项目目录。Windows 可双击 `安装技能.bat`。 |
| `keepalive on` | 注册 Windows 登录启动项并拉起常驻巡检；其它平台仅巡检。 |

公共参数：`--days 365`、`--limit 600`、`--max-steps 400`、`--session ID`、`--project PATH`、`--port 4178`。

绿色版不依赖外部环境：五个 bat 脚本均调用 `bin/runtime/node.exe` + `bin/cli.mjs`，随包内置 Node 22。目标环境限定为 Windows + WorkBuddy / CodeBuddy；日常使用不需要 `node_modules`。

## 二、鲁棒性

### 端口与复用

- 端口被占用时 `open` 不报错，改由 OS 分配空闲端口；`keepalive status` 可查实际端口。
- 复用服务必须同时通过“端口一致 + pid 存活 + 健康检查”三重判定，陈旧状态文件不会被误当成存活服务。
- 守护侧如果发现端口被**外来进程**占用，只记录到 `.bdy-guard.log` 并停止重试，避免无限重启；如果占用者是同类健康服务，则静默退出。

### 四个运行态文件

| 文件 | 含义与写入时机 |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}`；`open` 复用/启动后写，守护重启后写，`stop` 删除。 |
| `.bdy-stopped` | `stop` 写入时间戳；`open` 删除；守护读到则本轮静默，`keepalive on` 也据此不启动守护。 |
| `.bdy-guard.pid` | 常驻巡检写自身 pid，收到 SIGINT/SIGTERM 时清理；`stop` 杀掉并删除。 |
| `.bdy-guard.log` | 追加重启成功、失败与端口占用记录，用于排错。 |

这些文件全部被 `.gitignore` 排除，不进公开仓库。

### 守护巡检与自清理

`bin/guard.mjs` 每 60 秒执行一次 `checkOnce()`：孤儿检测 → stop 意图 → ping 健康检查 → 外来占用判定 → 必要时以 detached 方式重启 daemon 并等待 8 秒确认。另有 `BDY_GUARD_TEST_ONCE=1` 可单次运行后退出，便于测试。

自清理包括：检测到 `bin/cli.mjs` 所在技能副本已消失时，杀掉在册 daemon、删除 CodeBuddy 命令与目录、卸载登录启动项、删除 pid 文件；登录启动器 `bdy-context-keepalive.cmd` 在 marker / guard / node 缺失时也会自删。`uninstall` 会清理副本、启动项、四个运行态文件与 `*.tmp-*` 临时文件，但保留技能外的分析缓存。

### 采集容错

- **原子写入**：先写 `.tmp-<pid>` 再 rename，避免中途崩溃留下半个文件。
- **单条容错**：单个 transcript 或 CodeBuddy IDE 会话解析失败只跳过，不中断整体采集。
- **两套采集在同一进程完成**：`collect.mjs` 顺序跑 WorkBuddy JSONL（`analyze-wb`）与 CodeBuddy IDE 会话（`analyze-cb`），都在一次 `collect`/`open` 内跑完，不需要用户手动跑两次。`--cloud=show` 才额外纳入云端会话（默认隐藏），CLI 当前不转发该参数。
- **缓存与增量**：解析结果缓存在技能外 `~/.workbuddy/cache/bdy-context-analysis-v2`；未变会话直接命中，变化内容按字节偏移只读尾部。`force=true` 才走 `--full` 全量重扫并重新拉余额。
- **节流与看门狗**：服务按 dirty 标记 + 15 秒节流增量采集，文件监听 1.5 秒防抖；采集子进程有 180 秒总超时与 stage 停滞检测，超时即 kill，不会永久卡住。
- **积分降级**：余额取不到时沿用真实 API 快照，再不行只用本地真实消耗并标记 `balanceKnown:false`，绝不编造数字。
- **首屏降级**：页面先 POST `/live` 的 `tier=base` 取轻量索引挂载，再后台补齐详情；无本机服务时保持空壳而不是假数据。常规轮询默认 10 秒，只取轻量索引。

## 三、停止方式

`stop` 的确切动作（按顺序）：

1. 按 `.bdy-guard.pid` 向守护发 SIGTERM，随后删除 pid 文件。
2. 按 `.bdy-server.json` 中记录的 pid 向 daemon 发 SIGTERM（best-effort），随后删除状态文件。
3. 写入 `.bdy-stopped`，让任何残留守护在此后保持静默，直到下次 `open` 清除该标记。
4. 输出所停止的端口。

`stop` **不**卸载登录启动项、**不**删除日志、缓存与静态文件。因此：

- `stop`：只停当前服务，保留开机保活；下次登录或 `keepalive on` 仍会拉起。
- `keepalive off`：先 `stopDaemon()`，再卸载登录启动项，是彻底关闭保活。
- `uninstall`：在停服务之上删除安装副本、命令、运行态文件与临时文件。

`stop` 只按 pid 杀 daemon 与 guard，不遍历进程树；端口释放依赖被杀进程退出，没有额外的端口清理接口。

## 四、用法

### 触发入口

- 主 `SKILL.md` 的 frontmatter 描述触发词（上下文洞察、Token 花在哪里、上下文看板等），AI 按标准流程执行 `open` 后给出地址。
- `commands/bdy-context.md` 接收 `$ARGUMENTS`，调用技能并报告地址与会话数。
- `adapters/workbuddy/` 与 `adapters/codebuddy/` 提供两端原生技能与命令，`install` 后可在 WorkBuddy 技能列表或 CodeBuddy `/bdy-context` 触发。

### 静态预览与本地服务

`dist/web` 只是静态产物，直接 `python -m http.server` 打开会得到空壳，因为没有 `/api` 路由。必须通过 `open` 或 `serve` 启动本地服务。发布包随附的 `app/data` 必须是空桩；首次 `open`/`serve` 才会采集本机会话与积分并立即显示，数据不上传。当前开发副本若已有真实快照，应在打包 Release 前按 `PUBLISHING.md` 排除，不能原样分发。

### 积分凭证：代码实际优先级

余额来自 `POST /billing/meter/get-user-resource-summary`，`loadCredits()` 的实际执行顺序为：

1. `WORKBUDDY_CREDITS_JSON`（显式明细，最高优先级，跳过接口）。
2. 桌面应用实时 token（`api:desktop-live`，Windows 内置 `live-credits.exe` 从进程内存读取，不落盘）。
3. 显式凭证调接口：`WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`（Bearer，企业账号可加 `WORKBUDDY_ENTERPRISE_ID`）或 `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`；自动浏览器 Cookie 只在未提供 token 与显式 Cookie 时尝试。
4. 已保存的真实 API 快照 `app/data/credits.json`（仅 `api:` 来源且 `balanceKnown:true` 才可用，防止本地降级覆盖真实余额）。
5. 本地 `workbuddy.db` 的真实消耗，余额标记不可用。
6. 完全无数据时 `origin:'unavailable'`，提示去已登录的积分页查看。

关闭自动凭证读取用 `WORKBUDDY_NO_AUTO_CREDENTIALS=1`（同时关闭进程内存 token 与浏览器 Cookie 自动读）；接口地址可用 `WORKBUDDY_ENDPOINT` 覆盖。历史消耗始终来自本地数据库，不依赖登录。

### 故障排查

| 现象 | 处理 |
| --- | --- |
| 端口被占用 | `open` 会自动换端口；用 `keepalive status` 查实际端口，看 `.bdy-guard.log` 有无外来占用记录。 |
| 服务起不来 | 终端执行 `serve --port 4178` 直接看错误；`open` 超时提示也指向此命令。 |
| 页面空壳 / 无会话 | 确认是通过 `open`/`serve` 而非静态服务器打开；首次需等待采集完成；页面首屏只加载轻量索引，随后自动补齐。 |
| 余额显示不可用 | 属未登录或自动凭证被关闭时的预期降级；可用 `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` / `WORKBUDDY_CREDITS_JSON` 手动提供，历史消耗不受影响。 |
| 保活残留 / 无法彻底关闭 | `keepalive off` 卸载登录启动项；必要时 `uninstall`；守护发现技能副本消失会自清。 |
| 不想常驻 | `stop` 停服务，`keepalive off` 关保活；登录启动项只在 Windows 注册。 |
