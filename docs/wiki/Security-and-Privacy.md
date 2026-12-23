# 安全与隐私
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## 读取范围

上下文看板是本地看板，解析和展示都发生在本机。它只读三类数据：

1. WorkBuddy / WorkBuddy Code 在本机生成的 JSONL 会话文件，只读，不修改原文。
2. `~/.workbuddy/workbuddy.db` 中 `session_usage` 表的积分消耗，只读打开。
3. workbuddy.cn 官方积分接口中当前登录账号本人的余额，只读查询。

会话正文、文件路径、命令记录、Cookie 与 Token 不会上传到外部服务器，也不写入项目之外的位置。唯一出站请求是第 3 项。

## 敏感实现

余额查询的自动路径会读取本机已登录账号的 token 或 workbuddy.cn 域名 Cookie，仅用于本次查询，不落盘、不写日志、不外传。设置 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 可关闭自动路径。

本地服务只监听回环地址，不对外网开放。系统文件打开入口只处理用户点击的本机路径，不把路径内容发到任何服务器。

## 加固措施

- 不运行看板时执行 `node bin/cli.mjs stop`。
- 彻底关闭常驻巡检时执行 `node bin/cli.mjs keepalive off`。
- 分享目录前确认 `app/data/` 下没有真实会话数据。
- 从源码构建时检查 `upstream/` 树哈希未被改写，权威值见仓库 `docs/PUBLISHING.md`。

## 报告安全问题

优先通过 https://github.com/yushichadao/bdy-context/security/advisories/new 私有报告。公开 Issue 只用于非敏感问题，不要粘贴真实 Token、Cookie、会话正文或本机路径。

返回 [Wiki 首页](Home)。
