# 看板能力
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

| 卡片 | 解答的问题 |
| --- | --- |
| 上下文统计 / Token 统计 | 一次会话用了多少上下文，系统提示词、工具定义、用户消息、注入内容、助手回复和工具结果各占多少。 |
| 当前上下文 | 此刻模型窗口里有什么，堆叠条按完整窗口显示各项占用。 |
| 上下文时间线 | 每轮请求让窗口增长多少，压缩、剪枝、技能注入和模型切换发生在哪一步。 |
| 上下文浏览器 | 任意一步的原文是什么，工具参数、工具结果与助手回复能否展开核对。 |
| 事件 / 文件活动 / 命令执行 | Agent 读过写过哪些文件、执行过哪些命令、结果如何。 |
| 编队与洞察 | 当前 Agent、父级和子 Agent 是什么关系；多个会话合起来看上下文怎么变化。 |

## 阅读细节

- 看板内可切换 WorkBuddy、WorkBuddy Code 或两者合看。
- 会话标题和路径取自 transcript 的真实值，Windows 反斜杠保持完整。
- 子 Agent 不单列为会话，但在时间线、统计和编队里完整保留。
- 长列表每页 50 条，列表窗口按视口高度固定并内部滚动，翻页器贴卡片底。
- 时间戳按浏览器语言本地化，活跃时长用无限 `H:MM:SS`，空闲超过 30 分钟不计。
- 时间线支持滚轮缩放与适应宽度。

界面细节的由来见仓库 `docs/DIFFERENCES.md`。

返回 [Wiki 首页](Home)。
