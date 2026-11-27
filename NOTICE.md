上下文看板（bdy-context）
Copyright 2026 yushichadao

本产品包含 bowenliang123 开发的 dsh-context v0.87.1
(https://github.com/bowenliang123/dsh-context)，采用 Apache License 2.0。
上游许可证全文原样保留在 upstream/LICENSE。

upstream/ 下的上游客户端源码、共享类型、语言字典和 CSS 文件在磁盘上
保持原样。界面差异来自构建期 transform、宿主外壳和数据源适配层，
不是对上游文件的直接编辑。

上下文看板是 dsh-context 移植版，由 yushichadao 维护，
用于 Windows 上的 WorkBuddy / CodeBuddy 本地上下文可视化。界面对外产品名
是“上下文”，版本号与原项目保持一致；“bdy-context”只作为内部技能名、
目录名和命令名保留。

本适配版的改动：

- 私有 UI 与工作区路径包在构建期用 shims/ 下的最小替身替换，
  upstream/ 里的 import 语句和源码文件都不改。
- bin/collect.mjs 把 WorkBuddy / CodeBuddy 的 JSONL 会话映射成
  上游 Timeline 数据格式；会话名、子 Agent 归属、工作目录、
  命令与文件序号、积分消耗都在这一层适配。
- app/main.jsx 与 app/shell.css 提供独立宿主外壳，挂载上游
  ContextView、FleetView 和 OverviewPanel；轨迹页已移除。
  分页、固定视口、卡片对齐、系统文件打开和设置页布局差异由宿主层补齐。
- app/api-shim.js 在页面内应答上游 HTTP 路由，并新增 live、collect、
  ping、media、detail、open 等本地路由；空结果保留真实状态，不伪造数据。
- app/host-vars.css 内置设计变量，独立运行不需要 DeepSeek Harness。
- adapters/ 提供 WorkBuddy / CodeBuddy 的原生技能与命令；
  旧的 dsh-context 条目只标记为已迁移，数据不删除。
- bin/ 提供采集器、CLI、巡检和 Windows 计划任务保活。
- vite.config.mjs 在构建期把显示身份对齐为“上下文 v0.87.1”，
  并把插件信息卡的项目链接指向 yushichadao/bdy-context；原作者署名与
  上游项目链接仍保留在插件设置页、本文件和 upstream/LICENSE 中，
  符合 Apache-2.0 的署名要求。

本适配版同样按 Apache License 2.0 发布，全文见：
http://www.apache.org/licenses/LICENSE-2.0
