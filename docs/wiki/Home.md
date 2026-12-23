# 上下文看板 Wiki
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

上下文看板是 Windows 桌面上 WorkBuddy / WorkBuddy Code 的本地上下文看板，移植自 bowenliang123 的 dsh-context 项目。对外产品名是“上下文看板”，界面按简体中文、English、日本語、Español、Français、Deutsch、Русский、Português 八种语言显示对应翻译；代号 bdy-context 是技术标识，任何语言下都保留英文，用作技能名、目录名和命令名。当前版本 v0.99.0，版本号随上游 dsh-context 发布同步；本项目不是 dsh-context 的官方版本，也不表示获得上游背书。

## 快速入口

| 入口 | 地址 |
| --- | --- |
| 官网 | https://cub3d-editor.cn/bdy-context/ |
| 仓库 | https://github.com/yushichadao/bdy-context |
| 绿色包下载 | https://github.com/yushichadao/bdy-context/releases/latest |
| 安全与隐私 | https://github.com/yushichadao/bdy-context/security |

## Wiki 导航

- [快速开始](https://github.com/yushichadao/bdy-context/wiki/Quick-Start)：下载、安装、打开看板、停止与保活。
- [看板能力](https://github.com/yushichadao/bdy-context/wiki/Features)：六类卡片、宿主切换、会话与子 Agent 的处理方式。
- [积分与 Token](https://github.com/yushichadao/bdy-context/wiki/Credits-and-Tokens)：本地估算与实际用量的双口径，余额来源与关闭开关。
- [常见问题](https://github.com/yushichadao/bdy-context/wiki/FAQ)：支持范围、数据边界、版本号、更新与排错。
- [安全与隐私](https://github.com/yushichadao/bdy-context/wiki/Security-and-Privacy)：读取范围、敏感实现、漏洞报告入口。
- [开发与发布](https://github.com/yushichadao/bdy-context/wiki/Development)：源码构建、transform 约束、Release 与上游边界。
- [相关链接](https://github.com/yushichadao/bdy-context/wiki/Links)：官网、仓库、Releases、上游项目与许可证。

## 它在做什么

它把两端在本机生成的 JSONL 会话转换成可读面板，回答三个问题：Agent 正在携带什么，这些内容从哪里来，它们如何被使用。解析、统计和展示都发生在本机；唯一出站请求是读取当前账号本人的余额。
- 12.23 随上游同步到 v0.99.0，对外名称统一为 WorkBuddy Code；采集器 `writeAtomic` 临时文件名加自增序号，消除并发写详情时的 rename ENOENT 竞态。目录、进程名、环境变量与日志路径等固定技术键值保持兼容。

## 支持范围

只适配 Windows 桌面上的 WorkBuddy / WorkBuddy Code。不支持 macOS、Linux 或纯浏览器部署；网页部署也不具备本机系统打开能力。
