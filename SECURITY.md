# 安全与隐私说明

## 支持范围

当前 dsh-context移植版（版本号 0.87.1）为受支持版本。更早的适配版本不再接收安全修复。

## 本项目会读取什么

`bdy-context` 是一个本地看板，所有解析与展示都发生在本机。它只读三类数据：

1. WorkBuddy / CodeBuddy 在本机生成的 JSONL 会话文件（只读，不修改原文）。
2. `~/.workbuddy/workbuddy.db` 中 `session_usage` 表的积分消耗（只读打开）。
3. workbuddy.cn 官方积分接口中**当前登录账号本人**的余额（只读查询）。

会话正文、文件路径、命令记录、Cookie 与 Token 不会被上传到任何外部服务器，也不写入项目之外的位置。唯一的出站网络请求是第 3 项的余额查询；接口地址可用 `WORKBUDDY_ENDPOINT` 覆盖。

## 需要知情的敏感实现

余额查询需要登录态，本项目提供两条自动路径，它们读取的是用户本人、本机、已登录账号的数据，但绕过了常规凭证输入界面：

- **桌面应用路径**（Windows）：`bin/lib/live-credits.exe` 从正在运行的 WorkBuddy 进程内存中读取当前账号 access token，仅用于本次查询；token 不落盘、不写日志、不外传、不挪作他用，随桌面应用刷新。
- **浏览器登录态路径**：`bin/lib/browser-cookie.mjs` 只读取本机浏览器中 workbuddy.cn 域名的登录 Cookie，只读、不写回、不匹配其它站点。

如果不希望启用这两条自动路径，设置环境变量 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 即可完全关闭，改用手动提供的 `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE`，或直接提供 `WORKBUDDY_CREDITS_JSON` 跳过接口。任何路径取不到数据时都显示“余额不可用”，不会编造数字。

完整的合规边界与一票否决清单见 [COMPLIANCE.md](./COMPLIANCE.md)。

## 报告安全问题

如发现漏洞、越界数据访问或隐私风险，请通过 GitHub 仓库的 Issue 提交，并尽量包含：复现步骤、涉及的文件/路径、影响范围、建议的修复方式。**请不要在公开 Issue 中粘贴真实 Token、Cookie、会话正文或本机路径**，可只提供脱敏后的片段。

维护者会优先处理涉及以下情形的报告：未授权访问他人数据、数据外传、凭据留存或泄露、隐蔽驻留、绕过平台授权。

## 用户可自行采取的加固措施

- 设置 `WORKBUDDY_NO_AUTO_CREDENTIALS=1`，完全关闭自动凭证读取。
- 不运行看板时执行 `node bin/cli.mjs stop`；需要彻底关闭常驻巡检时执行 `node bin/cli.mjs keepalive off`。
- 发布或分享目录前确认 `app/data/` 下没有真实会话数据（仓库已通过 `.gitignore` 排除这些文件）。
- 从源码自行构建时，检查 `upstream/` 树哈希未被改写，避免引入非预期代码。
