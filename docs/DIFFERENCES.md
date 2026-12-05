# dsh-context 原版与 bdy-context 适配版对照

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文只回答一个问题：相对 dsh-context 原版，这个移植版到底改了哪些地方，为什么改，改完要去哪里复查。项目定位见 [PROJECT.md](./PROJECT.md)，运行机制见 [OPERATIONS.md](./OPERATIONS.md)，上游身份与许可见 [UPSTREAM.md](./UPSTREAM.md)，边界成因见 [EDGE-CASES.md](./EDGE-CASES.md)，仓库与绿色包的边界见 [PUBLISHING.md](./PUBLISHING.md)。

校对日期：2026-12-05。对照对象是 dsh-context 项目的 `upstream/` 源码快照（含受控更新的时间线交互文件），以及当前 bdy-context 源码和 `dist/web` 产物。

## 2026-12-05 实质变更落点

本节按当前绿色包 `bdy-context-v0.90.1.zip` 内的实际代码记录 12.5 的变更，供对照上游时按实现复查。项目版本保持 0.90.1，技能包代号为 0.90.5。

| 变更 | 包内实现 | 对使用者的意义 |
| --- | --- | --- |
| CodeBuddy 积分口径 | `bin/lib/transcript.mjs` 汇总每轮全部模型调用的 `providerData.rawUsage.credit`；free 额度的 `original_credit` 按官网明细记 0 | 21.9M 令牌会话从 36.20 修正为 578.15，与 plans-usage 一致；WorkBuddy 侧仍走 `session_usage.credit_json` 直出，两端口径对称 |
| CodeBuddy 最后消息 | 同一文件识别 `system-reminder` 结束标签后的用户正文，输出 `lastUser` | 会话卡片恢复显示最后一条真实提问 |
| 联网更新检查 | `bin/lib/update-check.mjs` 先读自有服务器 `cub3d-editor.cn/bdy-context/`，不可达时回退 GitHub releases/latest，并对 API 超时重试、降级到发布页 | 任一源可用即可发现新版，国内直连不再依赖 GitHub |
| 保活脚本编码 | `bin/lib/autostart.mjs` 以 UTF-16LE 带 BOM 写 `keepalive.vbs`，`schtasks` 输出按 GBK 识别“拒绝访问” | 中文路径不再因 WSH 按 ANSI 解码报 80070002，权限失败原因可读 |
| 控制台与权限 | 五个 `.bat` 统一 CRLF 与 `chcp 65001`，启动时检查管理员权限并申请提权；`bin/lib/browser-cookie.mjs` 子进程加 `windowsHide` | 中文不再乱码，计划任务注册失败原因明确，后台刷新不再弹出 PowerShell |
| 进程名适配 | `bin/lib/live-credits.py` 扫描 `WorkBuddy-app.exe`、`WorkBuddy.exe` 与 `CodeBuddy CN` | 桌面主进程改名后积分仍取真实接口余额 |
| 统计问号对齐 | `upstream/client/styles/stats.css` 的 `.lc-stat-q` 下移 1px | 问号圈与相邻文本垂直居中（界面微调，未列入 TIMELINE） |
| 详情缓存 | `bin/cli.mjs` 的 `collect --full` 强制重建详情缓存 | 修好的数据可立即复现，不被旧缓存掩盖 |
| 分发入口 | 绿色包与技能包 `bdy-context-skill-bootstrap-v0.90.5.zip` 双附件、双下载入口 | 仓库首页、GitHub Pages 与官网均可下载两种包 |

一句话概括：bdy-context 保留了 dsh-context 的界面骨架和类名，把宿主、数据源、费用语义、系统交互和保活链路全部换成了 Windows + WorkBuddy / CodeBuddy 本地实现。上游源码文件在磁盘上保持原样，真正运行时生效的改动来自 `app/`、`bin/`、`shims/` 和构建期 transform。

## 对照总表

| 模块 | dsh-context 原版 | bdy-context 适配版 | 对使用者的影响 |
| --- | --- | --- | --- |
| 运行形态 | DSH 客户端内插件，随宿主加载 | 本地 Node 服务加独立网页外壳 | 必须先启动 `open` 或 `serve`，静态服务器只能看到空壳 |
| 目标环境 | DeepSeek Harness 客户端 | Windows 桌面上的 WorkBuddy / CodeBuddy | 不支持 macOS、Linux 或纯浏览器部署 |
| 数据来源 | DSH 宿主暴露的会话投影、事件、usage 与附件 | 本机 WorkBuddy / CodeBuddy JSONL，加 WorkBuddy 本地数据库 | 首次运行要采集本机数据，之后服务运行期间做增量刷新 |
| 会话根目录 | 宿主提供会话定位 | 程序跟随产品配置目录、配置工作空间、会话库 cwd、本机历史记忆和显式配置 | 不靠 AI 猜目录、不全盘搜索；改过配置后旧位置仍可被扫描 |
| 会话归属 | 宿主提供会话列表与标题 | 从 transcript 读取真实标题和真实 cwd；子 Agent 并入父会话 | 子 Agent 不单列，但在时间线、统计和编队里完整保留 |
| 页面外壳 | 宿主提供会话选择、主题、语言、设置弹窗 | 自建 `native-shell`、SessionMenu、前进后退、整页设置 | 界面看起来接近原版，但操作入口由本项目的外壳提供 |
| 页面入口 | 上下文、编队、轨迹等入口由宿主提供 | 上下文、编队、洞察；轨迹页删除 | 不再维护已失效的轨迹入口 |
| 数据刷新 | 宿主事件驱动 | `/api/dsh-context/live` 先给 `tier=base` 轻量索引，后台补详情，页面每 10 秒轮询 | 首屏更快，详情逐步补齐 |
| 费用语义 | DeepSeek 余额、模型价格估算、货币符号 | WorkBuddy 积分；余额走只读接口，历史消耗走本地数据库 | 输出是积分，不是货币；取不到余额时显示不可用 |
| 资源打开 | 依赖宿主预览或链接行为 | 目录交给资源管理器，文本和代码交给记事本，二进制交给系统默认程序 | 任意后缀都能打开，不弹“选择程序”死框 |
| 分页 | 上游虚拟窗口与宿主滚动为主，没有本项目的数字分页器 | 事件、文件活动、浏览器分类、命令执行两侧都有数字分页，每页 50 条 | 长列表可逐页查看，滚动窗口高度固定 |
| 卡片几何 | 上游组件自身高度和滚动策略 | `vh` 固定视口、内部滚动、同行 stretch、翻页器贴卡片底，列表与翻页器之间留 6px | 不会为了分页器撑出大片空白，也不会把列表压成几行 |
| 时间显示 | 上游默认格式与文案 | 时间戳按浏览器语言本地化；活跃时长用无限 `H:MM:SS`，空闲超过 30 分钟不计 | 跨日和超长会话不再出现难读的 `94d` 或 `2271:29:15` |
| Token 口径 | 上游 toolCalls 分片 | 拆成 toolResults 与 toolCalls 两行 | agent 重会话里更能看清结果和调用各占多少 |
| 上下文堆叠 | 上游分类口径 | 系统提示词、工具及子智能体、对话消息、连接器及 MCP、技能五类，按最大余数法缩放 | 堆叠条总量与窗口总量一致，分类更贴近当前宿主 |
| 提示词注入 | `promptPrefix` / `promptSuffix` 注入 DSH harness | WorkBuddy / CodeBuddy 没有对应宿主接口，设置项移除 | 相关配置不会出现，也不会假装生效 |
| 保活 | 随 DSH 宿主进程存在 | Windows 计划任务 `bdy-context-keepalive` 加隐藏巡检进程 | 服务不挂在某个终端或 AI 会话的进程树上；注册失败时只打印原因 |
| 构建方式 | 插件源码基本就是运行时代码 | Vite alias 和 transform 改写后写入 `dist/web` | 改上游源码不等于改页面，必须重新构建并同步产物 |
| 分发形态 | 上游插件分发包 | 公开仓库加 Release 绿色包；仓库自带 Node 22 与精简 Python 3.14 运行时，绿色包另带预构建 bundle | 日常使用不需要另装 Node、npm、Python 或 `node_modules` |
| 许可证署名 | Apache-2.0，Copyright 2025 bowenliang123 | Apache-2.0，Copyright 2026 yushichadao，上游署名和许可证原样保留 | 属于移植衍生版，不表示获得上游背书 |

## 宿主层差异

dsh-context 依赖 DSH 宿主提供会话选择、主题、语言、设置弹窗和导航。bdy-context 没有这些宿主能力，所以在外壳层自己实现：

| 能力 | bdy 的实现位置 | 说明 |
| --- | --- | --- |
| 顶部品牌栏 | `app/main.jsx` 与 `app/shell.css` | WorkBuddy 图标、产品名、WorkBuddy / CodeBuddy 副标题 |
| 三个主入口 | `app/main.jsx` | 上下文、编队、洞察之间切换 |
| 会话菜单 | `app/main.jsx` | 自行维护行高和定位 |
| 前进后退 | `app/main.jsx` | 补回宿主原本提供的导航历史 |
| 设置页 | `app/main.jsx` | 独立整页设置，不是 dsh 的设置弹窗 |
| 首屏装载 | `app/main.jsx` | 先要轻量索引，再补详情，避免等待完整快照 |

这一层是“能独立运行”的关键。没有本地服务时，页面只能显示空壳；所有数据请求都依赖 `/api/dsh-context/*`。

## 数据层差异

采集器读取两端本机 JSONL，解析事件、请求、工具调用、文件操作和时间区间，再映射到上游 Timeline 数据格式。父会话和子 Agent 使用连续且不相交的 seq 空间，避免时间线锚点重复。

详情按 session 懒加载。`shims/contentFace.js` 把本地节点映射成上游期望的历史事件形状，上下文浏览器才能展开全文、工具参数、工具结果与请求头。

解析缓存落在 `~/.workbuddy/cache/bdy-context-analysis-v2`，按字节偏移追加尾部。未变会话直接命中缓存；手动强制刷新才走全量重扫，自动路径才是增量。

| 数据项 | dsh 原版 | bdy 适配版 |
| --- | --- | --- |
| 会话正文 | DSH 宿主投影 | WorkBuddy / CodeBuddy transcript |
| 会话定位 | 宿主给出 | 五类本机来源统一发现，历史根目录记在 `.bdy-roots.json` |
| 请求数值 | 宿主 usage | transcript 重建值与服务商报告值分开显示 |
| 时间线 | 宿主事件 | 本地 JSONL 解析后映射 |
| 增量更新 | 宿主事件流 | transcript 变化触发增量刷新 |
| 详情加载 | 宿主直接给出 | 按 session 懒加载 |
| delta | 宿主增量源 | 固定返回 null，让上游退回本地快照差分 |

根目录发现的同步入口给 watcher 用，异步入口给采集用，两者共用 `bin/lib/transcript.mjs` 里的规范化和去重。不要在两处各写一份。常规使用不需要在 AI 会话里手动调用 `collect`：首次由 `open` 触发采集，之后由服务和保活链路维护。

## 界面层差异

上游界面骨架保留：统计头、Token 与耗时统计同一行、`lc-cols-main` 左时间线右浏览器、belowFold 的事件与文件活动、命令执行独立一行。改动集中在以下几处：

| 位置 | 差异 |
| --- | --- |
| 轨迹页 | 整体删除，bundle 中不保留入口残留 |
| 设置页 | 改为独立整页，加入 WorkBuddy logo、上游 PluginConfigCard 和自有偏好组 |
| 文件活动 | 回到上游 belowFold 同一行，不再搬到浏览器列 |
| 日历弹层 | 从 body portal 改为锚定触发器旁边的 inline panel，避免滚动漂移 |
| 详情中间态 | 构建期 transform 改成明确的载入提示 |
| 文案与 tooltip | 时间 tooltip、时区、侧栏预览文案、其他开销说明按本地语义改写 |

卡片几何是单独一层。事件、文件、命令、程序、浏览器各有固定视口高度，列表自身内部滚动；同行卡片用 flex stretch 等高，多出的高度由列表视口吸收。翻页器固定在卡片底部，列表底和翻页器之间只留 6px。浏览器列与时间线的底部对齐仍靠前端读取两者 bottom 差值写入 CSS 变量，卡片结构大改时要重新检查。

## 系统交互差异

bdy-context 把“点开一个文件或目录”当作本机能力，而不是前端预览能力：

| 目标 | 处理方式 |
| --- | --- |
| 目录 | `explorer.exe` 打开资源管理器窗口，不传隐藏窗口参数 |
| 文本和代码文件 | `notepad.exe` 打开，包含 `.md` 等可能没有关联程序的文件 |
| 无关联后缀 | 读取前 8KB 嗅探内容，纯文本走记事本，二进制交给系统默认程序 |
| 图片、音频等媒体 | 交给系统默认程序 |
| 路径不存在 | 明确返回失败，不静默跳转 |
| 附件地址 | 单层 `searchParams` 解码，避免 `&`、`%`、`+` 路径被截断 |

这一层是 dsh-context 没有的本地宿主能力。实现放在 `bin/cli.mjs` 的 `/api/dsh-context/open` 和 `app/main.jsx` 的 `hostBridge.openResource`。

## 保活与进程差异

dsh-context 跟随宿主进程。bdy-context 用 Windows 计划任务 `bdy-context-keepalive` 承担保活：登录时触发，通过 `wscript` 隐藏启动巡检进程，每分钟检查服务，服务被强杀或崩溃后自动重启，并带代码版本自愈与单实例锁。旧的启动文件夹启动项会自动退役，避免重复巡检。

`stop` 只停当前服务，保留计划任务；`keepalive off` 才彻底关闭。计划任务注册依赖当前用户权限，注册失败时 CLI 会打印原因，看板仍可手动打开。公司策略禁用 `schtasks.exe` 或 `wscript.exe`、任务计划程序服务被禁、用户未登录、安全软件拦截都会让保活失效，本项目不承诺任意电脑绝对常驻。

## 构建与发布差异

上游源码快照放在 `upstream/`，不直接编辑。适配改动放在宿主层、shims、CLI 和构建期 transform：

| 路径 | 是否直接改 | 作用 |
| --- | --- | --- |
| `upstream/` | 仅受控更新例外 | 由 dsh-context 项目源码快照构成，时间线交互的 7 个文件为后续受控更新；其余按磁盘原样保留，用于校验和升级比对 |
| `app/` | 是 | 外壳、数据注入、页面内路由应答、主题变量 |
| `shims/` | 是 | 私有包最小替身和数据形状映射 |
| `bin/` | 是 | 采集器、CLI、巡检、系统打开、计划任务 |
| `vite.config.mjs` | 是 | alias 与构建期 transform |
| `dist/web/` | 构建生成 | 页面真正加载的产物；`index.html` 入库，assets 随绿色包提供 |
| `adapters/` 与 `SKILL.md` | 谨慎 | 插件信息和技能说明不随普通 UI 改动调整 |
| `app/data/` | 不入库 | 只放本机快照，仓库和绿色发布包不得带真实会话 |

当前快照有 217 个上游源文件（含受控更新的时间线交互文件）。升级上游前先按 [PUBLISHING.md](./PUBLISHING.md) 记录树哈希，升级后重新计算并更新那里的权威值。

## 已知不等价项

1. 系统提示词前后缀不生效。设置项已从 8 个语种中移除，构建期 transform 会清理对应 key，上游源文件未改。
2. `delta` 固定为 null，这是为了退回本地快照差分，不是服务端增量。
3. 手动强制刷新走全量扫描，不适合频繁点击；自动路径才是增量。
4. 构建期 transform 依赖字符串或正则匹配；升级上游时看构建输出的命中统计，任何必需项没命中都会报错中止。
5. 浏览器列与时间线底部对齐依赖 JS 写 CSS 变量，卡片结构变化后需要复查。
6. 详情懒加载有中间态，页面现在用构建期 transform 改成明确提示。
7. 计划任务注册依赖 Windows 权限，失败时不影响手动打开，但不保证常驻。
8. 仓库带内置 Node 与精简 Python 运行时，但不带 `dist/web/assets/` 和 `app/data/` 快照；绿色包才带预构建 bundle。
9. 安装技能前就已改走且产品不留痕的旧会话目录无法自动恢复，需要用户显式补配置。
10. 积分不是货币，不能拿 DeepSeek 模型价格去解释 bdy 的费用数字。
11. 系统打开只在本机有效，不声称网页部署也能打开本地路径。

## 升级上游时的复查清单

1. 备份并记录 `upstream/` 树哈希。
2. 构建后确认三个主入口、设置页、轨迹页已删除。
3. 确认事件、文件、命令、程序、浏览器五处分页器存在，每页 50 条，翻页器贴底，列表保持内部滚动。
4. 确认时间戳本地化、活跃时长格式、tooltip 和侧栏预览文案没有被上游覆盖。
5. 确认目录、Markdown、无关联后缀、媒体文件和不存在路径的打开行为。
6. 确认五类会话根目录来源仍然生效，历史根目录继续参与扫描。
7. 确认计划任务状态和代码版本自愈仍然有效。
8. 更新 [NOTICE.md](../NOTICE.md)、[UPSTREAM.md](./UPSTREAM.md)、本文和哈希记录，再发布绿色包。

结论：这个分支不是“换了数据源的 dsh-context”，而是“借用上游界面资产的 Windows 本地看板”。判断一个改动是否放错位置，只需看三点：有没有写回 `upstream/`、有没有动插件说明、有没有把本机数据带进仓库。三项都否，改动才在正确的层。
