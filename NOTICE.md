[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

上下文看板（bdy-context）
Copyright 2026 yushichadao

本文件是 Apache-2.0 要求的署名与改动说明：上游归属、本适配版做了哪些改动、
随包分发的第三方运行时及其许可证。项目定位见 README.md，完整边界见
COMPLIANCE.md，发布检查见 docs/PUBLISHING.md。

本产品包含 bowenliang123 开发的 dsh-context 项目源码及其衍生实现
(https://github.com/bowenliang123/dsh-context)，采用 Apache License 2.0。
上游许可证全文原样保留在 upstream/LICENSE。

上游客户端源码、共享类型、语言字典和 CSS 在 upstream/ 下按磁盘原样保留，
界面差异来自构建期 transform、宿主外壳和数据源适配层，不是对上游文件的
直接编辑。upstream/ 当前有 217 个源文件（含受控更新的时间线交互文件），树哈希与核验方法见
docs/PUBLISHING.md。

上下文看板是 dsh-context 项目的移植版，由 yushichadao 维护，用于 Windows 上的
WorkBuddy / CodeBuddy 本地上下文可视化。移植对象是 dsh-context 项目本身，不是
某个上游版本的完整快照；对外产品名是“上下文看板”，界面按八种语言显示对应
翻译，版本号随上游 dsh-context 发布同步，当前值以 `package.json` 为准；“bdy-context”
是代号，任何语言下都保留英文，用作内部技能名、目录名和命令名。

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
- vite.config.mjs 在构建期从 `package.json` 读取版本号，把中文产品名对齐为
  “上下文看板 + 当前版本”，其他界面语言用对应翻译，代号 bdy-context 在所有语言下
  都保留英文；同时把时间显示、
  时区、文案、分页器和插件信息卡的项目链接指向 yushichadao/bdy-context，
  并按本地语义改写八语言的 Token 页脚口径。原作者署名与上游项目链接仍保留在
  插件设置页、本文件和 upstream/LICENSE 中，符合 Apache-2.0 的署名要求。

上游鲸鱼娘形象随 Apache-2.0 上游作品一并保留，不作为本项目自有商标或
原创形象宣称。本项目不使用腾讯 buddy 形象。

绿色包内附带以下第三方运行时，仅供本机运行本看板使用：

- Node.js 22 运行时：`bin/runtime/node.exe`，许可证见 `bin/runtime/NODE-LICENSE`（MIT 与各项第三方许可）。
- Python 3.14 精简运行时：`bin/runtime/python/`，只含 `live-credits.py` 用到的标准库和扩展，许可证见 `bin/runtime/python/LICENSE.txt`（Python Software Foundation License）。
- pywin32：`bin/runtime/python/site-packages/win32/`，用于读取桌面应用进程中的登录态；许可证见 `bin/runtime/python/site-packages/win32/License.txt`。

这些运行时不修改、不嵌入用户数据，也不随包携带任何人的会话、积分快照或凭据。

本适配版同样按 Apache License 2.0 发布，全文见：
http://www.apache.org/licenses/LICENSE-2.0
