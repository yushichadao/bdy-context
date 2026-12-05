# 运行手册

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文按实际代码描述启动、保活、停止、排错、采集、积分凭证与系统打开机制，是这些内容的唯一权威出处。产品能力见 [README.md](../README.md)，与原版的差异见 [DIFFERENCES.md](./DIFFERENCES.md)，边界成因见 [EDGE-CASES.md](./EDGE-CASES.md)。


## 2026-12-05 变更落点

- 更新检查：`bin/lib/update-check.mjs` 先读自有服务器 `cub3d-editor.cn/bdy-context/` 的下载链接版本，服务器不可达时回退 GitHub releases/latest；API 超时先重试，再降级到发布页。角标失败提示仍能给出手动更新路径。
- 保活与权限：五个 `.bat` 统一 CRLF 与 `chcp 65001`，启动即检查管理员权限并自动提权，拒绝提权时明确报“拒绝访问”；`bin/lib/autostart.mjs` 以 UTF-16LE 带 BOM 写 `keepalive.vbs`，按 GBK 解码 `schtasks` 输出，中文路径不再报 80070002；Cookie 解密子进程加 `windowsHide`，不再反复弹 PowerShell。
- 积分与会话：CodeBuddy 会话按 `rawUsage.credit` 汇总实际扣费、free 额度 `original_credit` 记 0；用户消息识别 `system-reminder` 结束标签后的正文，恢复“最后消息”预览；`bin/lib/live-credits.py` 扫描 `WorkBuddy-app.exe`、`WorkBuddy.exe` 与 `CodeBuddy CN`。修复后数据可用 `collect --full` 强制重建详情缓存立即复现。

## 权限要求

Windows 下五个 `.bat` 脚本都必须以管理员身份运行：注册计划任务保活需要管理员权限。双击时脚本先检测权限，非管理员会自动申请提权，需在 UAC 弹窗中确认。拒绝提权时 `install` 与 `keepalive on` 会返回“拒绝访问”，看板仍可用 `open` 手动打开。中文 Windows 的 `schtasks.exe` 输出按 GBK 解码并归一化，不再把权限错误显示成乱码。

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

### 命令清单

| 命令 | 行为 |
| --- | --- |
| `open` | 一键采集、后台起服务、打开浏览器；默认命令。 |
| `serve --port 4178` | 前台服务，阻塞运行；适合 IDE 预览与排错。 |
| `status` | 只读检查服务、端口、保活、快照时间与积分核对状态；不采集、不构建、不启动、不写文件。 |
| `collect` | 只采集数据，不启动服务、不构建。 |
| `build` | 只重新构建前端到 `dist/web`。 |
| `all` | 采集加构建，输出静态入口路径。 |
| `stop` | 停止后台服务，保留计划任务。 |
| `install --target both\|workbuddy\|codebuddy\|project` | 安装为原生技能。 |
| `uninstall --target both` | 删除安装副本、命令、计划任务与运行态文件。 |
| `keepalive on\|off\|status` | 管理 Windows 计划任务保活。 |

公共参数：`--days 365`、`--limit 600`、`--max-steps 400`、`--session ID`、`--project PATH`、`--port 4178`。绿色包里的命令都用 `bin/runtime/node.exe` 运行，不依赖系统 PATH；积分助手由 `bin/runtime/python/python.exe` 执行。

未知命令不再落到 `all` 分支，而是打印合法命令列表并以退出码 2 结束。只有显式执行 `all` 或 `collect` 才会采集，排错时优先用 `status`。

## 保活

Windows 保活使用计划任务 `bdy-context-keepalive`。任务由 Task Scheduler 服务持有，登录时触发，通过 `wscript` 启动隐藏的巡检进程，不挂在终端或 AI 会话的进程树上。`install` 会注册任务，`keepalive on` 会重新注册、立即运行一次并退役旧的“启动”文件夹启动项；`keepalive off` 会删除任务并停服务。

巡检进程每 60 秒执行一次检查：孤儿检测、停止意图、ping 健康检查、外来端口占用判定、必要时重建服务并等待 8 秒确认。它带单实例锁，并用 `codeVersion` 指纹检测磁盘代码变化，旧服务会在下一轮自动重建，不需要手动重启。

如果计划任务注册失败，CLI 会打印原因。常见原因是当前用户权限不足或组织策略禁止 `schtasks.exe` / `wscript.exe`。这时看板仍可通过 `open` 手动打开，只是没有登录自启。任务计划程序服务被禁、用户未登录、安全软件拦截同样会让保活失效，本项目不承诺任意电脑绝对常驻。

`keepalive status` 输出 JSON，字段包括 `scheduledTask`、`scheduledTaskName`、`autostart`、`autostartPath`、`guard`、`guardPid`、`service` 和 `port`。`bin/keepalive.vbs` 是安装时生成的启动包装，不属于源码。`stop` 只停服务并保留任务；`keepalive off` 才彻底关闭常驻巡检。

## 运行态文件

| 文件 | 含义与写入时机 |
| --- | --- |
| `.bdy-server.json` | `{pid, port, lastOpen}`；`open` 或守护重启后写，`stop` 删除。 |
| `.bdy-stopped` | `stop` 写入时间戳，`open` 删除；守护读到后本轮静默。 |
| `.bdy-guard.pid` | 巡检写自身 pid，退出时清理。 |
| `.bdy-guard.log` | 追加重启成功、失败与端口占用记录。 |
| `.bdy-roots.json` | 采集时写入的历史根目录，上限 400 条；一次性 `--roots` 不落盘。 |
| `session-roots.txt` | 用户显式补充的额外会话目录，每行一个，`#` 开头为注释，格式见 `session-roots.example.txt`。 |

这些文件都被 `.gitignore` 排除，不进公开仓库。`uninstall` 会清理服务运行态文件，但保留技能外的分析缓存 `~/.workbuddy/cache/bdy-context-analysis-v2`，避免重装后重新全量解析。

## 数据采集

采集器在同一进程内顺序跑 WorkBuddy JSONL 与 CodeBuddy 会话，结果原子写入临时文件后 rename。单条 transcript 解析失败只跳过，不中断整体采集。

根目录发现收敛在 `bin/lib/transcript.mjs`，五类来源共用一套规范化和去重：产品配置目录、配置里的工作空间、会话库 cwd、本机历史记忆、用户显式配置。环境变量优先于默认目录；会话库只读并限制 cwd 数量，只补入 `.workbuddy/sessions`、`.codebuddy/sessions`、`.codebuddy/logs`，不做全盘搜索。每次采集把自动解析出的根目录写入 `.bdy-roots.json`，改过配置后旧位置仍会被扫描。产品不记录旧缓存目录，若用户在安装技能前就改过配置且产品不留痕，旧目录无法自动恢复。显式配置写在 `session-roots.txt`，每行一个目录，支持 `~`；`BDY_CONTEXT_ROOTS` 与 `--roots` 按 `path.delimiter` 分隔。`open`、`serve`、`collect` 和后台巡检读同一套根目录。输出文件由 transcript 的绝对路径定位，不设输出目录配置。

解析缓存按会话文件字节偏移追加尾部，未变会话直接命中。服务按 dirty 标记与 15 秒节流增量采集，文件监听有 1.5 秒防抖。采集子进程有 180 秒超时与 stage 停滞检测。手动刷新按钮走 `--full` 全量重扫，不适合当作常规刷新手段。

页面首屏先取 `/live` 的 `tier=base` 轻量索引挂载，再后台补齐详情。常规轮询每 10 秒一次。无本机服务时保持空壳，不显示假数据。详情按 session 从 `app/data/details/` 懒加载；切到子 Agent 较多的会话时，详情到达前会显示明确的载入提示。

## 停止

`stop` 按顺序执行：

1. 按 `.bdy-guard.pid` 向巡检发 SIGTERM，随后删除 pid 文件。
2. 按 `.bdy-server.json` 的 pid 向服务发 SIGTERM，随后删除状态文件。
3. 写入 `.bdy-stopped`，让残留巡检保持静默，直到下次 `open` 清除。
4. 输出所停止的端口。

`stop` 不删除计划任务、日志、缓存和静态文件。要彻底关闭常驻巡检用 `keepalive off`；要删除安装副本用 `uninstall`。`stop` 只按 pid 杀进程，不遍历进程树。

## 在系统打开

点击看板中的文件或目录会请求本地 `/api/dsh-context/open`：

- 目录交给 `explorer.exe`，不使用隐藏窗口参数，否则资源管理器窗口不可见。
- 前 8KB 嗅探为文本的文件交给 `notepad.exe`，覆盖 `.md`、`.ts`、`.jsx`、`.json`、`.css` 等可能没有关联程序的文件。
- 二进制或媒体文件交给系统默认程序。
- 路径不存在返回明确失败，前端提示用户，不做静默跳转。

附件地址只经过一次 `searchParams` 解码，含 `&`、`%`、`+` 的路径也能正确还原。这个功能只在本机有效，网页部署不具备。

## 积分凭证

积分不是货币。历史消耗始终来自本机 `workbuddy.db` 的 `session_usage.credit_json`，按 `conversationRequestId` 归属到每次请求，不依赖登录。余额来自 `POST /billing/meter/get-user-resource-summary`，`loadCredits()` 的实际优先级是：

1. `WORKBUDDY_CREDITS_JSON`：直接给出积分明细，最高优先级。
2. 桌面应用实时 token：Windows 上由内置 Python 运行时 `bin/runtime/python/python.exe` 执行 `bin/lib/live-credits.py`，从正在运行的 WorkBuddy 进程内存读取当前账号 token，只用于这一次查询，不落盘。脚本从 `/console/accounts` 解析真实 uid 供同人校验，按 `/realms/copilot` + `aud=account` 优先挑 token，扫描与请求分两段预算。内置运行时缺失时才回退到旧版 `live-credits.exe`，该路径没有账号标识，界面按“未核对”处理。
3. 显式凭证：`WORKBUDDY_ACCESS_TOKEN` / `CODEBUDDY_ACCESS_TOKEN`，或 `WORKBUDDY_COOKIE` / `WORKBUDDY_COOKIE_FILE`；企业账号可加 `WORKBUDDY_ENTERPRISE_ID`。
4. 已保存的真实 API 快照，仅 `api:` 来源且 `balanceKnown:true` 才采用，并标注非实时。
5. 本地数据库真实消耗，余额标记不可用。
6. 完全无数据时显示不可用。

同人校验按账号而非机器：两侧账号都转成 SHA-256 key，只留尾号四位；key 不同就不并列余额和本机消耗。同一账号换机器可复用真实快照，不同账号在同一台机器上拒绝复用，旧的无 key 快照一律拒绝。一次失败的刷新不会覆盖已有真实快照；只有真实 API 响应才写成实时来源。

`WORKBUDDY_NO_AUTO_CREDENTIALS=1` 同时关闭进程内存 token 与浏览器 Cookie 自动读取。接口地址可用 `WORKBUDDY_ENDPOINT` 覆盖。这两条自动凭证路径属于需要用户知情的敏感实现，约束与关闭方式见 [SECURITY.md](../SECURITY.md) 与 [COMPLIANCE.md](../COMPLIANCE.md)。

## 排错

| 现象 | 处理 |
| --- | --- |
| 端口被占用 | `open` 会自动换端口；用 `status` 查实际端口，看 `.bdy-guard.log` 有无外来占用记录。 |
| 服务起不来 | 终端执行 `serve --port 4178` 直接看错误。 |
| 页面空壳或无会话 | 确认通过 `open` 或 `serve` 打开，而不是静态文件服务器；首次需等待采集完成。 |
| 会话漏了旧目录 | 看 `.bdy-roots.json` 是否包含该目录；装技能前就改走的产品配置不会被记录，需写 `session-roots.txt` 或给 `--roots`。 |
| 余额不可用 | 未登录或自动凭证被关闭时的预期降级；可用环境变量手动提供，历史消耗不受影响。 |
| 计划任务未注册 | 查看 CLI 打印的原因；当前权限不足或策略禁用时只能手动打开。 |
| 文件点击无反应 | 确认路径存在；纯文本应走记事本，二进制应走系统默认程序。 |
| 不想常驻 | `stop` 停服务，`keepalive off` 删除计划任务。 |

更多历史边界、成因与落点见 [EDGE-CASES.md](./EDGE-CASES.md)。
