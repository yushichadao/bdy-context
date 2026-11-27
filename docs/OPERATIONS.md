# 启动、保活、停止与排错

本文按实际代码描述运行机制，面向部署者和日常使用者。产品功能见 [README.md](../README.md)，与原版的差异见 [DIFFERENCES.md](./DIFFERENCES.md)。

## 启动

### 一键打开

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
```

Windows 可直接双击 `打开看板.bat`。`open` 按顺序完成：

1. 删除 `.bdy-stopped`，清除上次 `stop` 留下的停止意图。
2. 仅在缺少 `app/data/live-index.json` 或 `dist/web/index.html` 时同步执行一次采集与构建；已有预构建产物则不重建。
3. 复用判定：状态文件端口一致、记录的 pid 存活、该端口 `/ping` 返回 `service==='bdy-context'`。三者同时满足就开浏览器并返回。
4. 否则由系统分配空闲端口，以 detached 方式拉起 `_serve-daemon`，`stdio:'ignore'` 加 `unref()`。
5. 8 秒内每 200ms 探活，超时提示改用 `serve --port` 查看错误。
6. 写入 `.bdy-server.json`，打开系统默认浏览器，并确保巡检存在。

发布包只带空桩数据。首次打开会采集本机会话与积分；已有本机快照会直接复用，服务运行期间按 transcript 变化做增量刷新。

### 其他命令

| 命令 | 行为 |
| --- | --- |
| `serve --port 4178` | 前台服务，阻塞运行；适合 IDE 预览与排错。 |
| `collect` | 只采集数据，不启动服务、不构建。 |
| `build` | 只重新构建前端到 `dist/web`。 |
| `all` | 采集加构建，输出静态入口路径。 |
| `install --target both\|workbuddy\|codebuddy\|project` | 安装为原生技能。 |
| `uninstall --target both` | 删除安装副本、命令、计划任务与运行态文件。 |
| `keepalive on\|off\|status` | 管理 Windows 计划任务保活。 |

公共参数：`--days 365`、`--limit 600`、`--max-steps 400`、`--session ID`、`--project PATH`、`--port 4178`。

## 保活

Windows 保活使用计划任务 `bdy-context-keepalive`。任务由 Task Scheduler 服务持有，登录时触发，通过 `wscript` 启动隐藏的巡检进程，不挂在终端或 AI 会话的进程树上。`keepalive on` 会注册任务、立即运行一次、退役旧的“启动”文件夹启动项；`keepalive off` 会删除任务并停服务。

巡检进程每 60 秒执行一次检查：孤儿检测、停止意图、ping 健康检查、外来端口占用判定、必要时重建服务并等待 8 秒确认。它带单实例锁，并用 `codeVersion` 指纹检测磁盘代码变化，旧服务会在下一轮自动重建，不需要手动重启。

如果计划任务注册失败，CLI 会打印原因。常见原因是当前用户权限不足或组织策略禁止 `schtasks.exe`。这时看板仍可通过 `open` 手动打开，只是没有登录自启。

`keepalive status` 输出 JSON，字段包括 `scheduledTask`、`scheduledTaskName`、`autostart`、`guard`、`guardPid`、`service` 和 `port`。`bin/keepalive.vbs` 是安装时生成的启动包装，不进入仓库。

## 运行态文件

| 文件 | 含义与写入时机 |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}`；`open` 或守护重启后写，`stop` 删除。 |
| `.bdy-stopped` | `stop` 写入时间戳，`open` 删除；守护读到后本轮静默。 |
| `.bdy-guard.pid` | 巡检写自身 pid，退出时清理。 |
| `.bdy-guard.log` | 追加重启成功、失败与端口占用记录。 |

这些文件都被 `.gitignore` 排除，不进公开仓库。`uninstall` 会清理它们，但保留技能外的分析缓存 `~/.workbuddy/cache/bdy-context-analysis-v2`，避免重装后重新全量解析。

## 数据采集

采集器在同一进程内顺序跑 WorkBuddy JSONL 与 CodeBuddy 会话，结果原子写入临时文件后 rename。单条 transcript 解析失败只跳过，不中断整体采集。

默认扫描根目录是产品配置目录下的 `projects` / `sessions`、当前工作目录下的 `.workbuddy/sessions` 与 `.codebuddy/logs`。产品配置目录优先取运行时环境变量 `WORKBUDDY_CONFIG_DIR` / `CODEBUDDY_CONFIG_DIR`（对应设置里的“系统缓存目录”），未设置时才是 `~/.workbuddy` / `~/.codebuddy`；`app-config.json` 的 `defaultWorkspacePath` 对应“默认工作空间存储路径”，显式配置过就一并扫描；WorkBuddy 的 `workbuddy.db` 与 CodeBuddy 的 `codebuddy-sessions.vscdb` 还提供会话 cwd，采集时只补入这些 cwd 下的 `.workbuddy/sessions`、`.codebuddy/sessions`、`.codebuddy/logs`，有数量上限，不做全盘搜索。产品不持久化“旧缓存目录”的位置，因此每次采集会把实际解析出的根目录合并写入技能根目录的 `.bdy-roots.json`（上限 400 条），下次继续扫描；一次性 `--roots` 不会写进历史。该文件是本机状态，已加入 `.gitignore`，删除后只是失去跨配置变更的记忆力，不影响当前扫描。用户把会话挪到产品配置之外时，在技能根目录建 `session-roots.txt`，每行一个额外目录，支持 `~` 与 Windows 绝对路径；`#` 开头的行是注释。该文件只放目录，不放会话正文，并已被 `.gitignore` 排除。一次性覆盖可用 `BDY_CONTEXT_ROOTS`（同样按 `path.delimiter` 分隔），命令参数用 `--roots "D:\AI\会话;C:\Users\me\Documents\Agent logs"`。CLI 的 `open`、`serve`、`collect` 和后台巡检都会读同一套根目录，避免只看默认位置而漏采。不要把 transcript 正文目录当成输出目录；生成文件由 transcript 记录的绝对路径打开，输出文件放哪都不影响采集。

解析缓存按会话文件字节偏移追加尾部，未变会话直接命中。服务按 dirty 标记与 15 秒节流增量采集，文件监听有 1.5 秒防抖。采集子进程有 180 秒超时与 stage 停滞检测。手动刷新按钮走 `--full` 全量重扫，不适合当作常规刷新手段。

页面首屏先取 `/live` 的 `tier=base` 轻量索引挂载，再后台补齐详情。常规轮询每 10 秒一次。无本机服务时保持空壳，不显示假数据。

详情按 session 从 `app/data/details/` 懒加载。切到子 Agent 较多的会话时，详情到达前会显示明确的载入提示。

## 停止

`stop` 按顺序执行：

1. 按 `.bdy-guard.pid` 向巡检发 SIGTERM，随后删除 pid 文件。
2. 按 `.bdy-server.json` 的 pid 向服务发 SIGTERM，随后删除状态文件。
3. 写入 `.bdy-stopped`，让残留巡检保持静默，直到下次 `open` 清除。
4. 输出所停止的端口。

`stop` 不删除计划任务、日志、缓存和静态文件。要彻底关闭常驻巡检用 `keepalive off`；要删除安装副本用 `uninstall`。`stop` 只按 pid 杀进程，不遍历进程树。

## 在系统打开

点击看板中的文件或目录会请求本地 `/api/dsh-context/open`：

- 目录交给 `explorer.exe`，不使用隐藏窗口参数。
- 前 8KB  sniff 为文本的文件交给 `notepad.exe`，覆盖 `.md`、`.ts`、`.jsx`、`.json`、`.css` 等无关联后缀。
- 二进制或媒体文件交给系统默认程序。
- 路径不存在返回明确失败，前端提示用户，不做静默跳转。

附件地址只经过一次 `searchParams` 解码，含 `&`、`%`、`+` 的路径也能正确还原。

## 积分凭证

余额来自 `POST /billing/meter/get-user-resource-summary`，实际顺序是：

1. `WORKBUDDY_CREDITS_JSON`，显式明细，最高优先级。
2. 桌面应用实时 token，Windows 上由 `live-credits.exe` 从进程内存读取，不落盘。
3. 显式凭证：`WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`，或 `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`。企业账号可加 `WORKBUDDY_ENTERPRISE_ID`。
4. 已保存的真实 API 快照，仅 `api:` 来源且 `balanceKnown:true` 才采用。
5. 本地 `workbuddy.db` 的真实消耗，余额标记不可用。
6. 完全无数据时显示不可用。

`WORKBUDDY_NO_AUTO_CREDENTIALS=1` 同时关闭进程内存 token 与浏览器 Cookie 自动读取。接口地址可用 `WORKBUDDY_ENDPOINT` 覆盖。历史消耗始终来自本地数据库，不依赖登录。

## 排错

| 现象 | 处理 |
| --- | --- |
| 端口被占用 | `open` 会自动换端口；用 `keepalive status` 查实际端口，看 `.bdy-guard.log` 有无外来占用记录。 |
| 服务起不来 | 终端执行 `serve --port 4178` 直接看错误。 |
| 页面空壳或无会话 | 确认通过 `open` 或 `serve` 打开，而不是静态文件服务器；首次需等待采集完成。 |
| 余额不可用 | 未登录或自动凭证被关闭时的预期降级；可用环境变量手动提供，历史消耗不受影响。 |
| 计划任务未注册 | 查看 CLI 打印的原因；当前权限不足时只能手动打开。 |
| 文件点击无反应 | 确认路径存在；纯文本应走记事本，二进制应走系统默认程序。 |
| 不想常驻 | `stop` 停服务，`keepalive off` 删除计划任务。 |
