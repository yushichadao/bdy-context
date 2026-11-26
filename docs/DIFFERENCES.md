# dsh 原版与 bdy 适配版的差别

校对时间：2026-11-26。基准为当前 `bdy-context` 源码与构建产物；dsh 原版基准为本机安装的 `dsh-context v0.87.1` 及 `upstream/` 源码快照。更早的审计记录保存在工作区 `__bdy-debug-archive/workspace/bdy-dsh-audit.md`，其中关于版本口径的描述已被本文取代（现已统一为 v0.87.1）。

一句话概括：**bdy 不是把 dsh-context 原样接进来**，而是一个带独立外壳、独立采集器、独立 API 层与大量构建期源码变换的衍生版。上游组件文件在磁盘上仍是原样，类名、卡片结构和大部分中文文案也保留了 dsh 的样子，但运行时真正执行的代码已被 Vite 改写。

## 总览

| 维度 | dsh-context（原版） | bdy-context（本适配版） |
| --- | --- | --- |
| 运行形态 | DSH 客户端内的插件 | 独立网页看板 + 本地 Node 服务 |
| 数据来源 | DSH 宿主会话投影、事件、usage、附件 | WorkBuddy / CodeBuddy 本机 JSONL + WorkBuddy 本地数据库 |
| 费用语义 | DeepSeek 余额、模型价格估算费用 | WorkBuddy 积分余额、真实请求积分事件 |
| 页面外壳 | 宿主提供会话选择、前后导航、主题/语言、设置弹窗 | 自建 native-shell / 会话菜单 / 前进后退 / 整页设置 |
| 主 tab | 上下文、编队；洞察为单独入口；无轨迹页 | 上下文、编队、洞察（受设置开关控制）；轨迹页已彻底删除 |
| 分页 | 依赖上游虚拟窗口与宿主滚动 | 数字分页器，每页 50 条，固定滚动窗口 |
| 构建 | 插件随宿主加载，源码即运行时 | Vite 构建期 23 个 transform + 9 条 alias，产物在 `dist/web` |
| 系统提示词注入 | `promptPrefix` / `promptSuffix` 注入 DSH harness | 无宿主注入接口，输入框仅保留显示，不生效 |
| 许可证 | Apache-2.0（bowenliang123） | Apache-2.0（yushichadao），上游许可原样保留 |

## 1. 宿主与运行形态

dsh-context 是 DSH 客户端里的插件，会话投影、systemPrompt 注入、workspace 路径和设置持久化都由宿主提供，它本身不需要独立的本地 HTTP 服务。

bdy 自己实现了一整套外壳与运行链路：

- `native-bar`：WorkBuddy 图标、`bdy-context` 品牌与“WorkBuddy / CodeBuddy”副标题。
- `native-tabs`：上下文 / 编队 / 洞察三个页面切换。
- `native-refresh`：手动强制全量校准按钮（走 `--full`，见第 8 节）。
- `SessionMenu`：自定义会话下拉，自行维护行高与菜单定位。
- `useNavHistory`：最多 50 条 tab/session 导航记录，补回 dsh 宿主原本提供的前进后退。
- `SettingsPage`：独立整页设置，不是 dsh 的设置弹窗。
- 本地服务：必须经 `bin/cli.mjs serve/open` 启动；`python -m http.server` 只能得到空壳，因为没有 `/api`。首屏先取 `/api/dsh-context/live` 的 `tier=base` 轻量索引挂载页面，后台再补齐详情；页面每 10 秒轮询，服务端按 dirty 标记与 15 秒节流做增量采集。

## 2. 数据源与数据语义

这是最大的差异：不是同一份数据换了层皮，而是把上游 wire shape 重新喂满了另一套应用的会话数据。

- 采集：`bin/collect.mjs` 读取 WorkBuddy / CodeBuddy JSONL；`bin/lib/transcript.mjs` 解析事件、请求、工具调用、文件操作与时间区间；`bin/lib/codebuddySessions.mjs` 处理 CodeBuddy 会话；`bin/lib/categoryBreakdown.mjs` 计算五类上下文权重。
- 子 Agent 会话并入父会话，项目内保留完整消息；项目列表不把子 Agent 单列为项目。父会话与子 Agent 使用连续且不相交的 seq 空间，避免重复锚点。
- transcript 不写请求头和工具注册表：采集器按原版语义从用户上下文重建系统提示词，从实际调用参数重建工具 schema；用户真实问题从 `user_query` 拆出，不再与 system-reminder 混成一条注入；`RequestRecord.total` 与各组成项保持一致。
- 详情按 session 从 `app/data/details/` 懒加载；`shims/contentFace.js` 把本地 JSONL 节点映射成上游期望的历史事件形状，使上下文浏览器能展开全文、工具调用/结果、系统提示词与请求头。
- 缓存落在 `~/.workbuddy/cache/bdy-context-analysis-v2`，以字节偏移追加尾部；未变会话为纯缓存命中。

## 3. 页面与导航

上游界面骨架仍保留（统计头、Token/耗时统计同一行、`lc-cols-main` 左上下文+时间线 / 右浏览器、belowFold 事件+文件活动、命令执行独立一行），但 bdy 做了如下改动：

- 轨迹页（traj / Trajectory）整体删除，包括组件、tab、渲染分支与文案；当前 bundle 检索不到相关残留。该页面本就不属于 dsh-context 体系，是早期混入的外来 UI。
- 设置页改成独立整页：新增 hero DOM（`bdy-settings-hero-*`）、WorkBuddy logo、上游 `PluginConfigCard`、自有的“显示与偏好”组；上游 `PluginInfo` 卡片的“插件设置”按钮由 CSS 隐藏，因为当前已在设置页里。
- 文件活动回到上游 belowFold 同一行，不再被搬到浏览器列。
- 日历弹层从 body portal 改为锚定触发器旁边的 inline panel，避免滚动时漂移。

## 4. 分页与布局

dsh 原版没有数字分页器，主要依赖上游虚拟窗口与宿主滚动。bdy 新增：

- 事件列表 `ListPager listKey="events"`。
- 文件活动 `ListPager listKey="files"`。
- 上下文浏览器 DNA 平铺与每个展开分类各自独立的 `listKey`。
- 命令执行右栏 / 程序左栏：`CommandListPager` / `ProgramListPager`。

分页器沿用上游 `lc-ov-pager` 样式家族，但 DOM 由宿主层注入；每页 50 条，切页只改变渲染窗口，不改变上游过滤与排序的全量数据。事件列表内部固定 `256px` 滚动窗口、取消撑高列表的 flex 行为，使分页紧贴列表；命令卡保持左右两栏各自分页。浏览器列去掉 `browserCap` 内联 maxHeight，`.lc-br-scroll` 高度绑定 `--bdy-browser-window`，由 JS 读取时间线与浏览器 bottom 差值迭代写入 CSS 变量，使两者底部齐平——这是一处 fragile coupling，卡片结构再变可能重新错位。

## 5. 统计口径与文案

- Token 环图把上游一个 `toolCalls` 分片拆成 `toolResults` 与 `toolCalls` 两行，避免 agent 重会话里单个工具块吞掉可读性。
- “其他开销”增加 tooltip，说明它是活跃时长里未归入模型等待、思考、回复、工具参数与执行的剩余时间。
- “当前上下文”改用 WorkBuddy 风格五类：系统提示词、工具及子智能体、对话消息、连接器及 MCP、技能；权重来自采集器 `categoryWeights`，再按最大余数法缩放到权威窗口总量；图例百分比按窗口计算并保留一位小数。Token 环图仍保留上游分类体系。
- 活跃时间从绝对墙钟改为会话起始偏移（如 `2:56`）；总览与会话列表仍用真实本地时间。时间轴 tooltip 改用与横轴同一条累计时长轴。
- 取消“超过 100 步自动进入总览”，保留手动总览按钮。
- 品牌由 DeepSeek / DSH 语义改为 WorkBuddy / CodeBuddy：插件名、仓库链接（`yushichadao/bdy-context`）、推介卡（本地 logo，离线展示）、八种语言的插件提示语（去掉“最佳 DSH 上下文插件”一类失真表述）、命令卡与程序卡的未知事件图标。原作者 bowenliang123 与 Apache-2.0 署名仍在 NOTICE、上游许可证、设置页 hero 与相关链接中。

## 6. 费用与积分

dsh 的余额与费用是 DeepSeek 平台语义，带货币符号和模型价格估算。`bdy` 改为 WorkBuddy 积分：

- 历史消耗来自 `workbuddy.db` 的 `session_usage.credit_json`，按 `conversationRequestId` 归属到每次请求，全时段累计，不依赖登录。
- 余额来自官方接口 `POST /billing/meter/get-user-resource-summary`，凭证优先级：桌面应用 live token（Windows 内置 exe 从进程内存读取，不落盘）→ 浏览器登录 Cookie → `WORKBUDDY_COOKIE` / `WORKBUDDY_ACCESS_TOKEN` → `WORKBUDDY_CREDITS_JSON`。
- `formatCost` 输出“xx 积分”，不再输出货币；取不到数据时显示 unknown / 0 并标明来源，不伪造数字。设置页积分入口指向 `https://www.workbuddy.cn/profile/plans-usage`。
- 敏感凭证路径可用 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 关闭，详见 `COMPLIANCE.md`。

## 7. API 路由

dsh 安装包后端路由包括 `version`、`attachment`、`balance`、`backfill`、`commands`、`detail`、`delta`、`facts`、`history`、`heads`、`fleet`、`overview`、`skills`、`recom`、`snapshot`。bdy 的应对：

- `app/api-shim.js` 在页面内实现 `overview`（summary / days / page / tally / projects）及其余路由；空结果规范化为可解码的空数组/对象，避免把“没有记录”显示成失败。
- `delta` 固定返回 `null`，让上游退回本地快照差分——bdy 没有对应的服务端增量源。
- 新增 dsh 没有的本地路由：`/api/dsh-context/live`（快照与采集状态，支持 `tier=base` 首屏轻量索引）、`/api/dsh-context/collect`（`force=true` 走 `--full`）、`/api/dsh-context/ping`、`/api/dsh-context/media`；`/api/dsh-context/detail` 由 loopback 服务按 session 提供，页面内 shim 不接管。

## 8. 已知限制与维护风险

1. **系统提示词前后缀不生效**：上游会把 `promptPrefix` / `promptSuffix` 注入 DSH harness；bdy 没有 WorkBuddy / CodeBuddy 宿主注入接口，设置只保存到状态，不会改变本机会话系统提示词。已通过构建期 `promptSettingsRemovalTransform()` 把该设置项整块从设置页移除，并清掉 8 个语种字典里的 5 个相关 key（共 40 处）；含匹配失败断言，上游结构变化会直接报错。`upstream/` 源文件未改。
2. **手动刷新是全量**：自动路径增量，`force=true` 逐字重扫全部 transcript 并重新拉余额；不适合当作常规刷新手段。
3. **构建期变换脆弱**：23 个 transform 靠字符串/正则匹配上游源码，9 条 alias 替换 DSH 私有包边界。上游升级后任何结构变化都可能让某条 transform 静默失效。建议升级前为每条 transform 加匹配命中数断言，构建时校验。
4. **底部对齐耦合**：浏览器列与时间线对齐依赖 JS 迭代写 CSS 变量，属于 fragile coupling。
5. **详情按需加载的中间态**：轻索引只带统计字段，`nodes/events` 等重字段在详情文件里按需拉取。切到有多子 Agent 的会话时，详情加载完成前上游会把 Agent 收进虚线“安静 Agent”框、任务列表显示几乎空白的骨架且文案为“历史数据加载失败”。bdy 用构建期 `fleetLoadingStateTransform()` 与 `app/shell.css` 把该中间态改为明确的“正在载入编队详情”提示并弱化虚线框；加载完成后数据与空态均正常。
6. **版本口径**：本机 dsh 实际为 0.87.1，当前 bdy 文档、SKILL 元信息与构建期版本文案均已统一为 v0.87.1。发布前仍应抽检插件信息卡与 bundle 内版本常量，确认没有旧字符串残留。
6. **历史数据体积**：`app/data` 曾累积数 GB 的 `*.tmp-*` 临时文件与 39 个旧 `index-*.js` bundle；这些不属于源码，发布包与仓库均应排除。
