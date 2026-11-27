# dsh 原版与 bdy 适配版的差异

校对日期：2026-11-27。基准是当前 bdy-context 源码与构建产物，上游基准是 dsh-context v0.87.1 与 `upstream/` 源码快照。

一句话概括：bdy 不是把 dsh-context 原样接进来，而是带独立外壳、独立采集器、独立 API 层和构建期源码变换的衍生版。上游组件文件在磁盘上保持原样，类名、卡片结构和大部分中文文案也保留，但运行时真正执行的代码由 Vite 改写。

## 总览

| 维度 | dsh-context 原版 | bdy-context 适配版 |
| --- | --- | --- |
| 运行形态 | DSH 客户端内插件 | 独立网页看板加本地 Node 服务 |
| 数据来源 | DSH 宿主会话投影、事件、usage、附件 | WorkBuddy / CodeBuddy 本机 JSONL 加 WorkBuddy 本地数据库 |
| 费用语义 | DeepSeek 余额与模型价格估算 | WorkBuddy 积分余额与请求积分事件 |
| 页面外壳 | 宿主提供会话选择、主题、语言、设置弹窗 | 自建 native-shell、会话菜单、前进后退、整页设置 |
| 主入口 | 上下文、编队；洞察与轨迹随宿主入口提供 | 上下文、编队、洞察；轨迹页已删除 |
| 分页 | 依赖上游虚拟窗口与宿主滚动 | 数字分页器，每页 50 条，固定视口内部滚动 |
| 构建 | 插件随宿主加载，源码即运行时 | Vite 构建期 transform 与 alias，产物写入 dist/web |
| 系统提示词注入 | promptPrefix / promptSuffix 注入 DSH harness | 无宿主注入接口，相关设置项已从设置页移除 |
| 保活 | 随 DSH 宿主进程 | Windows 计划任务持有隐藏巡检进程 |
| 许可证 | Apache-2.0，bowenliang123 | Apache-2.0，yushichadao，上游许可原样保留 |

## 宿主与运行形态

dsh-context 是 DSH 客户端里的插件，会话投影、systemPrompt 注入、工作区路径和设置持久化都由宿主提供，本身不需要独立 HTTP 服务。

bdy 自己实现了一整套外壳和运行链路：

- native-bar 显示 WorkBuddy 图标、产品名与 WorkBuddy / CodeBuddy 副标题。
- native-tabs 在上下文、编队、洞察之间切换。
- SessionMenu 自行维护会话下拉的行高和定位。
- useNavHistory 补回宿主原本提供的前进后退。
- SettingsPage 是独立整页设置，不是 dsh 的设置弹窗。
- 本地服务必须经 `open` 或 `serve` 启动。直接用静态文件服务器只能得到空壳，因为 `/api` 不存在。
- 首屏先取 `/live` 的 `tier=base` 轻量索引，后台补齐详情，之后每 10 秒轮询。

## 数据源与语义

采集器读取 WorkBuddy / CodeBuddy 的 JSONL，解析事件、请求、工具调用、文件操作与时间区间，并映射到上游 Timeline 数据格式。子 Agent 请求并入父会话，项目列表不把子 Agent 单列；父会话与子 Agent 使用连续且不相交的 seq 空间，避免重复锚点。

详情按 session 懒加载。`shims/contentFace.js` 把本地 JSONL 节点映射成上游期望的历史事件形状，上下文浏览器因此能展开全文、工具参数和结果、系统提示词与请求头。

解析缓存落在 `~/.workbuddy/cache/bdy-context-analysis-v2`，按字节偏移追加尾部。未变会话直接命中缓存，手动强制刷新才走全量重扫。

## 页面与导航

上游界面骨架保留：统计头、Token 与耗时统计同一行、`lc-cols-main` 左时间线右浏览器、belowFold 的事件与文件活动、命令执行独立一行。

bdy 的改动包括：

- 轨迹页整体删除，当前 bundle 检索不到相关残留。
- 设置页改为独立整页，加入 WorkBuddy logo、上游 PluginConfigCard 和自有偏好组。
- 文件活动回到上游 belowFold 同一行，不再被搬到浏览器列。
- 日历弹层从 body portal 改为锚定触发器旁边的 inline panel，避免滚动漂移。
- 时间戳按浏览器语言本地化，活跃时长用无限小时加分秒表示。

## 分页与卡片几何

dsh 原版没有数字分页器，主要依赖上游虚拟窗口和宿主滚动。bdy 为事件、文件活动、上下文浏览器分类和命令执行两侧都注入了分页器，沿用上游 `lc-ov-pager` 样式家族，每页 50 条。

列表窗口使用视口高度变量：事件和文件约 64vh，命令与程序约 66vh，浏览器约 58vh，均设上限。每个列表固定高度并在内部滚动，窗口不会撑高整张卡片。翻页器固定在卡片底部，列表底和翻页器之间只留 6px。同行卡片由 flex stretch 等高，多出的高度由列表视口吸收，不产生空白带。

浏览器列与时间线的底部对齐仍由前端读取两者 bottom 差值写入 CSS 变量。这是一处耦合，卡片结构大改时需要重新检查。

## 统计口径与文案

- Token 环图把上游一个 toolCalls 分片拆成 toolResults 与 toolCalls 两行，便于读 agent 重会话。
- 其他开销增加 tooltip，说明它是活跃时长里未归入等待、思考、回复、工具参数与执行的剩余时间。
- 当前上下文采用系统提示词、工具及子智能体、对话消息、连接器及 MCP、技能五类，权重按最大余数法缩放到窗口总量。
- 活跃时间从绝对墙钟改为会话起始偏移，总览与会话列表仍用真实本地时间。
- 品牌由 DeepSeek / DSH 语义改为 WorkBuddy / CodeBuddy，仓库链接指向 yushichadao/bdy-context，去掉失真宣传与极限词。原作者署名与 Apache-2.0 仍在 NOTICE、上游许可证、设置页和相关链接中。

## 费用与积分

dsh 的余额和费用是 DeepSeek 语义，带货币符号和模型价格估算。bdy 改为 WorkBuddy 积分：

- 历史消耗来自 `workbuddy.db` 的 `session_usage.credit_json`，按 `conversationRequestId` 归属到每次请求。
- 余额来自官方只读接口。凭证优先级是桌面进程 token、浏览器登录 Cookie、显式 token / Cookie、真实 API 快照、本地消耗降级。
- 输出格式是积分，不是货币。取不到数据时标明来源并提示不可用，不编造数字。
- `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 可关闭自动凭证读取。

## API 路由

`app/api-shim.js` 在页面内应答上游路由，空结果规范化为可解码的空数组或对象。新增的本地路由包括：

- `/api/dsh-context/live`：快照与采集状态，支持 `tier=base`。
- `/api/dsh-context/collect`：`force=true` 走全量重扫。
- `/api/dsh-context/ping`：服务健康与代码版本。
- `/api/dsh-context/media`、`detail`、`open`：媒体、详情和本地文件打开。

`delta` 固定返回 null，让上游退回本地快照差分，因为 bdy 没有对应的服务端增量源。

## 已知限制与维护风险

1. 系统提示词前后缀不生效。相关设置项已从设置页移除，构建期 transform 会清理 8 个语种的对应 key，上游源文件未改。
2. 手动刷新是全量，自动路径才是增量，不适合频繁使用。
3. 构建期 transform 依赖字符串或正则匹配，上游升级后可能静默失效，需逐项校验。
4. 浏览器列与时间线底部对齐依赖 JS 写 CSS 变量，卡片结构变化后需要复查。
5. 详情懒加载有中间态，已用构建期 transform 改为明确的载入提示。
6. 计划任务注册依赖 Windows 权限，失败时 CLI 会打印原因，看板仍可手动打开。
7. 源码仓库排除构建产物与会话数据，只有 Release 绿色包带预构建 bundle。
