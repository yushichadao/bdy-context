# 上下文看板 · bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

[![最新版本](https://img.shields.io/github/v/release/yushichadao/bdy-context?label=version)](https://github.com/yushichadao/bdy-context/releases/latest)
[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[观看真实操作演示](https://cub3d-editor.cn/bdy-context/#demo)

Windows 桌面上 WorkBuddy / CodeBuddy 的本地上下文看板。它把两端在本机生成的 JSONL 会话转成可读面板，回答三个问题：Agent 正在携带什么，这些内容从哪里来，它们如何被使用。

界面提供简体中文、英语、日语、西班牙语、法语、德语、俄语与葡萄牙语八种语言。会话解析都在本机完成，无需账号，会话正文不上传外部服务器。


## 2026-12-05 更新

- 两种下载：绿色包 `bdy-context-v0.90.1.zip` 与技能包 `bdy-context-skill-bootstrap-v0.90.5.zip`，仓库首页、GitHub Pages 与官网均可获取。项目版本仍为 0.90.1，技能包代号 0.90.5。
- 积分口径：CodeBuddy 汇总一轮内所有模型调用的 `rawUsage.credit`，free 额度的 `original_credit` 按官网明细记 0；一次 21.9M 令牌会话从 36.20 修正为 578.15，与 WorkBuddy 直接读取 `session_usage.credit_json` 的口径对称。
- 联网更新检查增加自有服务器源，服务器不可达时回退 GitHub；五个 `.bat` 须以管理员身份运行；保活脚本改用 UTF-16LE 编码，中文路径不再报错。详见 [更新记录](./docs/TIMELINE.md)。

## 看板内容

| 卡片 | 解答的问题 |
| --- | --- |
| 上下文统计 / Token 统计 | 一次会话用了多少上下文，系统提示词、工具定义、用户消息、注入内容、助手回复和工具结果各占多少。 |
| 当前上下文 | 此刻模型窗口里有什么，堆叠条按完整窗口显示各项占用。 |
| 上下文时间线 | 每轮请求让窗口增长多少，压缩、剪枝、技能注入和模型切换发生在哪一步。 |
| 上下文浏览器 | 任意一步的原文是什么，工具参数、工具结果与助手回复能否展开核对。 |
| 事件 / 文件活动 / 命令执行 | Agent 读过写过哪些文件、执行过哪些命令、结果如何。 |
| 编队与洞察 | 当前 Agent、父级和子 Agent 是什么关系；多个会话合起来看上下文怎么变化。 |

看板内可切换 WorkBuddy、CodeBuddy 或两者合看。会话标题和路径取自本机记录，子 Agent 在时间线、统计和编队中完整保留。

当前上下文优先采用 WorkBuddy / CodeBuddy 自身记录的真实用量；CodeBuddy 新版会话记录中的 skills 技能 token 单独计入技能分类。

## 快速开始

绿色包解压即用，不需要另外安装 Node、Python 或 npm。发布包里只有空桩数据，不带任何人的会话正文。

[下载最新绿色包](https://github.com/yushichadao/bdy-context/releases/latest)（始终指向最新版本），或从 [Releases 页面](https://github.com/yushichadao/bdy-context/releases) 查看历史版本。

[下载技能包（v0.90.5）](https://github.com/yushichadao/bdy-context/releases/download/v0.90.1/bdy-context-skill-bootstrap-v0.90.5.zip)（给技能市场或本地 skills 目录使用，首次运行时自动下载并校验绿色包）。

1. 让 AI 打开：把目录放到 WorkBuddy / CodeBuddy 的 skills 目录，说一句“打开上下文看板”。
2. 手动打开：Windows 下双击 `打开看板.bat`。
   > 权限：五个 `.bat` 都必须右键“以管理员身份运行”。脚本会检测权限并自动申请提权，请在 UAC 弹窗中确认；拒绝提权会导致安装与保活失败，看板仍可通过命令行手动打开。

服务启动后浏览器会自动打开本地页面，首次运行会在本机生成会话快照；之后打开会直接复用。端口被占用时会自动换一个空闲端口。

## 会话与积分

默认读取最近 365 天、最多 600 个会话，范围可以在启动时调整。看板只读本机 transcript，不修改原始会话文件。

会话里记录的 prompt / output 数值按实际值显示；组成项按本地估算重建，两种口径分别标注，不会混用。

积分分两部分：历史消耗来自本机数据库，按请求归属；账户余额来自官方只读接口。取不到余额时界面显示不可用。关闭自动读取凭证的方式见 [SECURITY.md](./SECURITY.md)。

会话里的文件和目录可以用本机程序打开：目录用资源管理器，文本和代码用记事本，其他文件交给系统默认程序。

## 文档导航

| 文档 | 内容 |
| --- | --- |
| [PROJECT.md](./docs/PROJECT.md) | 项目定位、能力、边界与许可总览 |
| [OPERATIONS.md](./docs/OPERATIONS.md) | 启动、保活、停止与排错 |
| [DIFFERENCES.md](./docs/DIFFERENCES.md) | 界面来源与设计说明 |
| [EDGE-CASES.md](./docs/EDGE-CASES.md) | 边界情况说明 |
| [UPSTREAM.md](./docs/UPSTREAM.md) | 上游项目与许可署名 |
| [PUBLISHING.md](./docs/PUBLISHING.md) | 发布检查与版本信息 |
| [SECURITY.md](./SECURITY.md) / [COMPLIANCE.md](./COMPLIANCE.md) / [CONTRIBUTING.md](./CONTRIBUTING.md) | 安全隐私、合规说明与贡献方式 |
| [NOTICE.md](./NOTICE.md) | 上游署名、适配说明与第三方组件许可 |
| [TIMELINE.md](./docs/TIMELINE.md) | 更新记录：从新到旧的重要节点 |
| [DEVELOPMENT.md](./docs/DEVELOPMENT.md) | 开发手记：移植理由、技术路线与遇到的困难 |

项目代号是 bdy-context，对外名称是“上下文看板”。界面源自 dsh-context 开源项目，版权归 bowenliang123；本适配版由 yushichadao 维护，同样采用 Apache-2.0 许可。许可文本以英文原文 [LICENSE](./LICENSE) 为准，中文译文见 [LICENSE_zh.md](./LICENSE_zh.md)，如有歧义以英文为准；署名与第三方组件见 [NOTICE.md](./NOTICE.md)。

欢迎提交 issue 和 pull request：https://github.com/yushichadao/bdy-context
