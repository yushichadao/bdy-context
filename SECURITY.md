# 安全与隐私说明

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文面向使用者，说明读取范围、需要知情的敏感实现、本地服务边界与安全加固方式。合规红线与改造约束见 [COMPLIANCE.md](./COMPLIANCE.md)，凭证优先级与运行机制见 [OPERATIONS.md](./docs/OPERATIONS.md)。

## 支持范围

以 GitHub Releases 标记的最新版本为受支持版本，具体版本号见 `package.json` 或 Releases 页。更早的适配版本不再接收安全修复。本项目只适配 Windows 桌面上的 WorkBuddy / WorkBuddy Code。

## 读取范围

bdy-context 是本地看板，解析和展示都发生在本机。它只读三类数据：

1. WorkBuddy / WorkBuddy Code 在本机生成的 JSONL 会话文件，只读，不修改原文。扫描根目录由程序从产品配置和会话库解析，不猜目录、不全盘搜索；本机历史根目录记在 `.bdy-roots.json`，本机显式配置写在 `session-roots.txt`，两者都可能包含私人路径，已被 `.gitignore` 排除。
2. `~/.workbuddy/workbuddy.db` 中 `session_usage` 表的积分消耗，只读打开。
3. workbuddy.cn 官方积分接口中当前登录账号本人的余额，只读查询。

会话正文、文件路径、命令记录、Cookie 与 Token 不会上传到外部服务器，也不写入项目之外的位置。唯一出站请求是第 3 项。接口地址可用 `WORKBUDDY_ENDPOINT` 覆盖。

## 需要知情的敏感实现

余额查询需要登录态。本项目提供两条自动路径，它们读取的是用户本人、本机、已登录账号的数据，但绕过了常规凭证输入界面：

- 桌面应用路径：Windows 上由随包内置的 `bin/runtime/python/python.exe` 执行 `bin/lib/live-credits.py`，从正在运行的 WorkBuddy 进程内存读取当前账号 access token，仅用于本次查询，不落盘、不写日志、不外传，随桌面应用刷新。内置运行时缺失时才回退到 `bin/lib/live-credits.exe`，该兜底路径不提供账号标识。
- 浏览器登录态路径：`bin/lib/browser-cookie.mjs` 只读取本机浏览器中 workbuddy.cn 域名的登录 Cookie，只读，不写回，不匹配其他站点。

不希望启用自动路径时，设置 `WORKBUDDY_NO_AUTO_CREDENTIALS=1`，改用手动提供的 `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE`，或直接提供 `WORKBUDDY_CREDITS_JSON` 跳过接口。任何路径取不到数据时都显示“余额不可用”，不会编造数字。

## 本地服务与保活

本地服务只监听回环地址，不对外网开放。系统文件打开入口只处理用户点击的本机路径，不把路径内容发到任何服务器，路径不存在会明确失败。

保活使用 Windows 计划任务 `bdy-context-keepalive`，由 Task Scheduler 服务持有，登录时触发，通过 `wscript` 隐藏启动巡检进程。它只启动本技能的巡检和服务，不安装系统服务、不伪装系统组件、不做隐蔽驻留。`keepalive off` 会删除任务并停止服务。计划任务注册依赖当前用户权限，注册失败时 CLI 会打印原因；公司策略禁用 `schtasks.exe` 或 `wscript.exe`、任务计划程序服务被禁、用户未登录等情况都会让保活失效，本项目不承诺任意电脑绝对常驻。

## 加固措施

- 设置 `WORKBUDDY_NO_AUTO_CREDENTIALS=1`，关闭自动凭证读取。
- 不运行看板时执行 `node bin/cli.mjs stop`，彻底关闭常驻巡检时执行 `node bin/cli.mjs keepalive off`。
- 分享目录前确认 `app/data/` 下没有真实会话数据，仓库已通过 `.gitignore` 排除这些数据。
- 从源码构建时检查 `upstream/` 树哈希未被改写，避免引入非预期代码；权威值与核验命令见 [PUBLISHING.md](./docs/PUBLISHING.md)。

## CodeQL 告警的分流口径

CodeQL 默认设置的扫描范围包含绿色包内置的 `bin/runtime/python/`，那是随包分发的 CPython 运行时与标准库，既不是本项目的适配器代码，也不在 `upstream/` 快照里。对这部分告警统一不改动内置标准库：本地打补丁会与 CPython 分叉，并在下次升级运行时被覆盖。升级以 CPython 官方发布为准。

已按上下文误报归档的内置运行时告警，逐条原因写在对应告警的关闭说明里，归纳如下：

- `http/server.py` 的 TLS 告警：`ssl.create_default_context()` 已经是安全默认值，规则没有跨过 `wrap_socket()` 识别出传入的上下文。
- `urllib/request.py` 的 MD5 / SHA-1 / SHA-256 告警：实现的是 RFC 7616 HTTP Digest 的 `algorithm` 取值，属于协议要求，不是口令存储哈希；SHA-256 分支同样被规则命中。
- `poplib.py` 的 MD5 告警：APOP（RFC 1939）协议指定 MD5。
- `imaplib.py` 的明文日志告警：`__debug__` 下的协议 trace，本项目不启用，也不接触账号凭证。
- `antigravity.py` 的明文输出告警：CPython 彩蛋模块，打印的是 xkcd 地理哈希坐标。
- `asyncio/windows_utils.py` 与 `multiprocessing/connection.py` 的临时文件告警：`tempfile.mktemp()` 只用于生成命名管道和本地套接口地址，不创建临时文件，且是 CPython 原码。

项目自身代码的两条同样按上下文误报归档：

- `bin/collect.mjs` 用 SHA-1 计算本地明细文件的缓存校验值，只用于判断是否需要重写，不涉及敏感数据，也不依赖抗碰撞性。
- `bin/lib/transcript.mjs` 用 `JSON.parse` 解码会话里被转义的本地媒体路径，外层有 try/catch，结果限定为绝对路径与已知媒体扩展名，并经 `fs.statSync` 校验，没有注入终点。

后续新增告警沿用同一口径：先判断文件是否属于内置运行时或 `upstream/` 快照；只有本项目适配器代码里的真实风险才改代码，改动记入 [NOTICE.md](./NOTICE.md) 的适配清单，不回写上游源码。

## 报告安全问题

优先通过 GitHub 私有漏洞报告提交：https://github.com/yushichadao/bdy-context/security/advisories/new 。报告默认只对维护者可见，适合包含尚未公开的细节；公开 Issue 只用于非敏感问题。尽量提供复现步骤、涉及文件、影响范围和建议修复方式，不要在公开 Issue 中粘贴真实 Token、Cookie、会话正文或本机路径。

维护者优先处理未授权访问他人数据、数据外传、凭据留存或泄露、隐蔽驻留、绕过平台授权的报告。
