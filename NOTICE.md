上下文看板（bdy-context）
Copyright 2026 yushichadao

本产品包含 bowenliang123 开发的 dsh-context v0.87.1
(https://github.com/bowenliang123/dsh-context)，采用 Apache License 2.0。
上游许可证全文原样保留在 upstream/LICENSE。

上游客户端源码、共享类型、语言字典和 CSS 在 upstream/ 下按磁盘原样保留，
界面差异来自构建期 transform、宿主外壳和数据源适配层，不是对上游文件的
直接编辑。upstream/ 当前有 215 个源文件，树哈希与核验方法见
docs/PUBLISHING.md。

上下文看板是 dsh-context 的移植版，由 yushichadao 维护，用于 Windows 上的
WorkBuddy / CodeBuddy 本地上下文可视化。界面对外产品名是“上下文”，版本号
跟随上游 v0.87.1；“bdy-context”只作为内部技能名、目录名和命令名保留。

本适配版的改动：

- 私有 UI 与工作区路径包在构建期用 shims/ 下的最小替身替换，upstream/ 里的
  import 语句和源码文件都不改。
- bin/collect.mjs 把 WorkBuddy / CodeBuddy 的 JSONL 会话映射成上游 Timeline
  数据格式；会话名、子 Agent 归属、真实 cwd、命令与文件序号、积分消耗都在
  这一层适配。会话根目录由 bin/lib/transcript.mjs 统一发现，跟随产品保存的
  目录，并用本机 .bdy-roots.json 记住历史位置。
- app/main.jsx 与 app/shell.css 提供独立宿主外壳，挂载上游 ContextView、
  FleetView 和 OverviewPanel；轨迹页已移除。分页、固定视口、卡片对齐、
  系统文件打开和设置页布局差异由宿主层补齐。
- app/api-shim.js 在页面内应答上游 HTTP 路由，bin/cli.mjs 另提供 live、
  collect、ping、media、detail、open 等本地路由；空结果保留真实状态，
  不伪造数据。
- app/host-vars.css 内置设计变量，独立运行不需要 DeepSeek Harness。
- adapters/ 提供 WorkBuddy / CodeBuddy 的原生技能与命令。
- bin/ 提供采集器、CLI、巡检和 Windows 计划任务保活；计划任务由
  bin/lib/autostart.mjs 注册，注册失败时打印原因，不影响手动打开。
- vite.config.mjs 在构建期把显示身份对齐为“上下文 v0.87.1”，把时间显示、
  时区、文案、分页器和插件信息卡的项目链接指向 yushichadao/bdy-context。
  原作者署名与上游项目链接仍保留在插件设置页、本文件和 upstream/LICENSE
  中，符合 Apache-2.0 的署名要求。

上游鲸鱼娘形象随 Apache-2.0 上游作品一并保留，不作为本项目自有商标或
原创形象宣称。本项目不使用腾讯 buddy 形象。

本适配版同样按 Apache License 2.0 发布，全文见：
http://www.apache.org/licenses/LICENSE-2.0
