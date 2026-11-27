# 安全与隐私说明

## 支持范围

当前 dsh-context 移植版 v0.87.1 为受支持版本。更早的适配版本不再接收安全修复。

## 读取范围

bdy-context 是本地看板，解析和展示都发生在本机。它只读三类数据：

1. WorkBuddy / CodeBuddy 在本机生成的 JSONL 会话文件，只读，不修改原文。
2. `~/.workbuddy/workbuddy.db` 中 `session_usage` 表的积分消耗，只读打开。
3. workbuddy.cn 官方积分接口中当前登录账号本人的余额，只读查询。

会话正文、文件路径、命令记录、Cookie 与 Token 不会上传到外部服务器，也不写入项目之外的位置。唯一出站请求是第 3 项。接口地址可用 `WORKBUDDY_ENDPOINT` 覆盖。

## 需要知情的敏感实现

余额查询需要登录态。本项目提供两条自动路径，它们读取的是用户本人、本机、已登录账号的数据，但绕过了常规凭证输入界面：

- 桌面应用路径：Windows 上的 `bin/lib/live-credits.exe` 从正在运行的 WorkBuddy 进程内存读取当前账号 access token，仅用于本次查询，不落盘、不写日志、不外传，随桌面应用刷新。
- 浏览器登录态路径：`bin/lib/browser-cookie.mjs` 只读取本机浏览器中 workbuddy.cn 域名的登录 Cookie，只读，不写回，不匹配其他站点。

不希望启用自动路径时，设置 `WORKBUDDY_NO_AUTO_CREDENTIALS=1`，改用手动提供的 `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE`，或直接提供 `WORKBUDDY_CREDITS_JSON` 跳过接口。任何路径取不到数据时都显示“余额不可用”，不会编造数字。

## 保活与本地服务

保活使用 Windows 计划任务 `bdy-context-keepalive`，由 Task Scheduler 服务持有，登录时触发。它只启动本技能的巡检和服务，不安装系统服务、不伪装系统组件、不做隐蔽驻留。`keepalive off` 会删除任务并停止服务。

本地服务只监听回环地址，不对外网开放。系统文件打开入口只处理用户点击的本机路径，不把路径内容发到任何服务器。

## 报告安全问题

如发现漏洞、越界数据访问或隐私风险，请通过 GitHub Issue 提交，尽量包含复现步骤、涉及文件、影响范围和建议修复方式。不要在公开 Issue 中粘贴真实 Token、Cookie、会话正文或本机路径，只提供脱敏片段。

维护者优先处理未授权访问他人数据、数据外传、凭据留存或泄露、隐蔽驻留、绕过平台授权的报告。

## 加固措施

- 设置 `WORKBUDDY_NO_AUTO_CREDENTIALS=1`，关闭自动凭证读取。
- 不运行看板时执行 `node bin/cli.mjs stop`，彻底关闭常驻巡检时执行 `node bin/cli.mjs keepalive off`。
- 分享目录前确认 `app/data/` 下没有真实会话数据，仓库已通过 `.gitignore` 排除这些文件。
- 从源码构建时检查 `upstream/` 树哈希未被改写，避免引入非预期代码。

完整边界见 `COMPLIANCE.md`。
