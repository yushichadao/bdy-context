# 边界情况与解决方案总表

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文是边界情况的总表：只讲已经遇到并解决的问题，以及明确声明不承诺的部分，按“现象 / 原因 / 处理方式 / 落点”列清。差异对照见 [DIFFERENCES.md](./DIFFERENCES.md)，运行机制见 [OPERATIONS.md](./OPERATIONS.md)，验证口径见 [PUBLISHING.md](./PUBLISHING.md)。

校对日期：2026-12-05。适配版本以 `package.json` 为准。

## 2026-12-05 新解决的边界情况

下表是绿色包 `bdy-context-v0.90.1.zip` 内已修复的边界，按“现象 / 原因 / 处理方式 / 落点”记录，可按包内代码复查。

| 现象 | 原因 | 处理方式 | 落点 |
| --- | --- | --- | --- |
| CodeBuddy 积分偏低（36.20） | 每轮只取最大的一次模型调用，漏掉同轮重试与额外调用 | 汇总全部调用的 `rawUsage.credit` | `bin/lib/transcript.mjs` |
| CodeBuddy 积分偏高（724.32） | free 额度的 `original_credit` 是折扣前参考值，官网实际记 0 | `original_credit` 记 0，不计入实际扣费 | `bin/lib/transcript.mjs` |
| 会话卡片最后消息为空 | 用户正文在 `system-reminder` 结束标签后，旧逻辑只认 `user_query` | 识别结束标签后的正文并输出 `lastUser` | `bin/lib/transcript.mjs`、`bin/collect.mjs` |
| 中文路径计划任务报 80070002 | VBS 以 UTF-8 无 BOM 写入，WSH 按 ANSI 解码把路径读乱 | 改 UTF-16LE 带 BOM | `bin/lib/autostart.mjs` |
| 计划任务失败提示乱码 | `schtasks` 在中文 Windows 输出 GBK，按 UTF-8 解码成乱码 | 按 GBK 读 Buffer，归一化“拒绝访问” | `bin/lib/autostart.mjs` |
| 反复弹出 PowerShell | Cookie 解密子进程未隐藏窗口 | 子进程加 `windowsHide: true` | `bin/lib/browser-cookie.mjs` |
| 联网更新误报离线 | GitHub API 单次 6s 超时过脆 | 重试一次再降级 releases/latest 页面，并增加自有服务器源 | `bin/lib/update-check.mjs` |
| 修好的数据仍显示旧值 | 详情缓存未失效 | `collect --full` 强制重建详情缓存 | `bin/cli.mjs` |

版本口径：产品版本以 `package.json` 的 `version` 为唯一来源，界面角标、`SKILL.md` frontmatter 与文档的动态版本徽章都从它派生，正文不写死具体数字，随上游 dsh-context 发布同步。下表个别案例里出现的带 `v` 版本号是当时问题的真实记录，只用于说明现象，不代表当前版本。移植对象是 dsh-context 项目本身，不是某个固定版本的快照；文中的具体上游版本只说明 `upstream/` 文件的来源时点与 Apache-2.0 署名。`upstream/` 的 217 个文件来自不同时点，不与任何单一上游 tag 逐字节一致，树哈希权威值与核验命令见 [PUBLISHING.md](./PUBLISHING.md)。

## 一、运行环境与分发

| 边界情况 | 原因 | 解决方案 | 落点 |
| --- | --- | --- | --- |
| 目标机没装 Node、npm、Python 或 node_modules | 绿色包必须开箱即用 | 内置 Node 22 与精简 Python 3.14，不读系统 PATH、不写注册表；日常运行不需要 node_modules | `bin/runtime/node.exe`、`bin/runtime/python/` |
| 内置 Python 缺原生依赖 DLL 起不来 | `_ctypes` 需要 libffi，`_ssl` 需要 libcrypto/libssl | 连同 libffi-8、libcrypto-3-x64、libssl-3-x64、zlib1、sqlite3 一起打包 | `bin/runtime/python/DLLs/` |
| `python314._pth` 里的 `import` 行被忽略并报错 | 该格式只认路径，不执行 import | 去掉 import 行，改由 `sitecustomize.py` 引导 pywin32_bootstrap | `bin/runtime/python/` |
| 积分助手输出中文在 Node 侧变乱码 | 内置 Python 默认按 GBK 写 stdout | 脚本里 `sys.stdout.reconfigure(encoding='utf-8')`，调用方再传 `PYTHONIOENCODING=utf-8` | `live-credits.py`、`credits.mjs` |
| 运行几次后包体积从 31MB 涨到 34MB | Python 写入 `__pycache__` | 调用时设 `PYTHONDONTWRITEBYTECODE=1`，并在 `.gitignore` 排除缓存 | `credits.mjs`、`.gitignore` |
| 内置运行时缺失 | 用户拿到了残缺目录 | 回退系统 Python，再回退旧版 `live-credits.exe`；exe 不带账号标识，界面按“未核对”处理 | `credits.mjs` |
| 保活包装脚本带本机绝对路径，换电脑就指错 | 脚本内容写死了安装目录 | `writeLauncherVbs()` 在注册计划任务时按当前 `process.execPath` 和 ROOT 动态生成，不入包 | `bin/lib/autostart.mjs` |
| 多次构建后绿色包残留旧 hash 的 JS/CSS | 构建不清目录 | 构建结束按 `index.html` 与主 bundle 的动态 import 建白名单，逐个清掉名单外的旧产物；Shiki 语言包按引用保留 | `vite.config.mjs`、PUBLISHING 检查清单 |
| 上游升级后构建期 transform 静默失效 | transform 靠字符串和正则匹配 | 27 条 transform 统一记录命中数，构建结束核对必需清单，命中为 0 直接报错；`upstream/` 仍逐字节不动 | `vite.config.mjs`、UPSTREAM |
| macOS、Linux、纯浏览器部署 | 代码路径依赖 Windows 进程、注册表式目录和系统程序 | 明确不支持，不假装跨平台 | README 支持范围 |

## 二、启动、服务与保活

| 边界情况 | 原因 | 解决方案 | 落点 |
| --- | --- | --- | --- |
| 用静态文件服务器打开只看到空壳 | 所有数据走 `/api/dsh-context/*`，静态服务器没有这些路由 | 必须从 `open` 或 `serve` 启动本地服务 | README、OPERATIONS 排错表 |
| 端口被占用 | 别的程序占了 4178 | 系统分配空闲端口；用 `keepalive status` 查实际端口，看 `.bdy-guard.log` 判断外来占用 | `bin/cli.mjs`、巡检 |
| 服务起不来 | 前台看不到错误 | 终端执行 `serve --port 4178` 直接暴露异常 | OPERATIONS 排错表 |
| 重复 `open` 起了多个服务 | 没有复用判定 | 状态文件端口一致、pid 存活、`/ping` 返回 `service==='bdy-context'` 三者同时满足才复用 | `bin/cli.mjs` |
| 启动后浏览器迟迟不出页面 | 服务起得比探活窗口慢 | 8 秒内每 200ms 探活，超时提示改用 `serve --port` 查错 | `bin/cli.mjs` |
| 服务被强杀或崩溃 | 进程不在了 | 巡检每 60 秒检查，必要时重建并等 8 秒确认，`stdio:'ignore'` 加 `unref()` 不挂终端 | `bin/guard.mjs` |
| 磁盘代码更新但旧服务还在跑 | 进程加载的是旧代码 | `codeVersion` 指纹检测变化，下一轮自动重建，不用手动重启 | `bin/guard.mjs` |
| 多个巡检同时跑 | 重复注册或手开 | 单实例锁保证只有一个巡检 | `bin/guard.mjs` |
| 旧“启动”文件夹启动项和新计划任务重复 | 历史版本残留 | `keepalive on` 时自动退役旧启动项 | `bin/lib/autostart.mjs` |
| 计划任务注册失败 | 权限不足、公司策略禁 `schtasks.exe` 或 `wscript.exe`、任务计划服务被禁、用户未登录、安全软件拦截 | CLI 打印具体原因；看板仍可手动 `open`，不谎称已开启常驻 | `bin/lib/autostart.mjs`、各文档 |
| 用户不想常驻 | 保活是主动注册的能力 | `stop` 只停服务保留任务；`keepalive off` 才删除任务并停服务 | README、OPERATIONS |
| `stop` 后残留巡检又把服务拉起 | 巡检读到了旧状态 | `stop` 写 `.bdy-stopped`，巡检本轮静默；下次 `open` 清除该标记 | `bin/cli.mjs`、`bin/guard.mjs` |
| 任意电脑绝对常驻 | 属于外部权限和策略控制 | 明确不承诺，只承诺注册失败时如实打印 | SECURITY、README |
| 更新角标永远不亮 | 上游客户端有 `/version` 检查和 updatePill，但绿色包本地服务没有该路由，shim 写死 `updateAvailable:false` | 服务端加 `/version`，用 Node 内置 https 查 releases latest，1 小时缓存；shim 转发到服务端，静态快照模式也给出可执行的更新提示 | `bin/lib/update-check.mjs`、`bin/cli.mjs`、`app/api-shim.js` |
| 角标显示 `vv0.88.0` | 上游 updatePill 自己补 `v`，接口若返回带 `v` 的 tag 就会变成双前缀 | 服务端统一输出纯数字版本号，客户端解码时再剥一次前导 `v`；网络、缓存、失败降级三条路径都规范化 | `bin/lib/update-check.mjs`、`vite.config.mjs` |
| GitHub 不可达 | 更新检查依赖 GitHub releases API；VM 或内网可能连不上 | 服务端返回 `failed=true` 和 `note`，角标显示“更新检查失败”并提供路径：可在 WorkBuddy 或 CodeBuddy 对话中让我自行更新此技能；也可打开 GitHub 发布页手动下载 | `bin/lib/update-check.mjs`、`vite.config.mjs`、`app/api-shim.js` |
| 更新提示只提示不安装 | 绿色包本地无插件市场；自有仓库尚未公开发布 releases | 检查与角标链接统一指向 `yushichadao/bdy-context` releases latest；未发布时不显示假版本号、不下载、不替换任何本地文件 | `bin/lib/update-check.mjs`、`vite.config.mjs` |
| 自有仓库没有版本却显示 `v0.88.0` | 切换到自有仓库后，本机缓存里还留着上游 dsh-context 的 `latest=0.88.0`；旧缓存不记仓库来源，又被 404 降级路径继续复用 | 缓存写入 `repo` 字段，读取时仓库不匹配直接作废；404 未发布时删掉缓存、不复用旧 latest，返回 `updateAvailable:false` 且 `failed:false`，角标不显示 | `bin/lib/update-check.mjs` |
| 点角标不跳 GitHub | 上游 `openPluginSettings` 命中宿主的 `openBundle`，`preventDefault` 掉了<a>链接 | 构建期移除该点击拦截，角标直接打开 GitHub 发布页 | `vite.config.mjs`、`app/main.jsx` |
| 受控更新上游时间线未同步 | 上游 0.87.2/0.88.0 加了滚轮缩放、常驻滚动条和时间线动画重播，但本移植版不是干净上游、还有大量构建期改写和 WorkBuddy 积分定制，不能整包覆盖 | 只取 `wheel.ts`、`timelineZoom.ts`、`overscroll.ts`、`tip.tsx`、两个时间线组件、`timelineChart.css`；各语言只合并 `timeline.overviewTip`/`zoomReset`；`overviewPanel.tsx`、余额组件与文案保持本地，避免引入两源下拉 | `upstream/client/`、`dist/web/` |

## 三、会话目录与输出文件

| 边界情况 | 原因 | 解决方案 | 落点 |
| --- | --- | --- | --- |
| 用户把对话目录放在非默认位置 | 产品配置和工作空间会改 | 五类来源统一发现：配置目录环境变量、`app-config.json` 的 `defaultWorkspacePath`、会话库 cwd、`.bdy-roots.json` 历史、用户显式配置 | `bin/lib/transcript.mjs` |
| 用户改过缓存目录 | 产品未必保存旧路径 | 每次采集把自动解析出的根目录写入 `.bdy-roots.json`，上限 400 条，旧位置继续扫 | `bin/lib/transcript.mjs` |
| 装技能前就改走且产品不留痕 | 旧路径无任何本机记录，程序无从得知 | 自动恢复做不到，只能用户写 `session-roots.txt` 或给一次 `--roots` | README、OPERATIONS 排错表 |
| 一次性 `--roots` 污染历史 | 临时目录不该长期参与扫描 | `--roots` 不落盘，只有自动解析出的目录进历史记忆 | `bin/collect.mjs` |
| 全盘搜索太慢且可能越界 | 目录发现不该靠猜 | 只读并限制 cwd 数量，只补入 `.workbuddy/sessions`、`.codebuddy/sessions`、`.codebuddy/logs` | `bin/lib/transcript.mjs` |
| 用户把输出文件乱放 | 输出路径不在项目内 | 从 transcript 读文件操作的绝对路径定位，不设输出目录配置 | README |
| 本机私人路径被提交 | 历史目录配置可能含敏感路径 | `.bdy-roots.json`、`session-roots.txt` 进 `.gitignore`，不入库 | `.gitignore` |
| 会话库只读且 cwd 异常多 | 避免拖垮扫描和越权 | 限制 cwd 数量，只读打开 | `bin/lib/transcript.mjs` |

## 四、采集与数据一致性

| 边界情况 | 原因 | 解决方案 | 落点 |
| --- | --- | --- | --- |
| 首次打开没有快照 | 发布包只带空桩 | `open` 内同步执行一次采集，再起服务 | `bin/cli.mjs` |
| 大会话解析慢 | 每次从头解析代价高 | 按字节偏移追加缓存，未变会话直接命中 | `~/.workbuddy/cache/bdy-context-analysis-v2` |
| 单条 transcript 解析失败 | 个别文件损坏 | 跳过该文件，不中断整体采集 | `bin/collect.mjs` |
| 采集子进程卡死 | 文件异常或停顿 | 180 秒超时加 stage 停滞检测 | `bin/collect.mjs` |
| 写入中途崩溃产生半截快照 | 直接覆盖会损坏旧数据 | 结果写临时文件后原子 rename | `bin/collect.mjs` |
| 会话还在增长 | 一次性快照会过期 | dirty 标记加 15 秒节流增量采集，文件监听 1.5 秒防抖 | 服务与 watcher |
| 用户频繁点手动刷新 | 手动路径是全量重扫 | 明确 `--full` 不适合当常规刷新，自动路径才是增量 | DIFFERENCES 已知项 |
| 子 Agent 会话重复或锚点冲突 | 父子会话各自编号会撞 | 子 Agent 并入父会话，用连续且不相交的 seq 空间 | `bin/collect.mjs` |
| 首屏等完整快照太慢 | 详情数据量大 | `/live` 先给 `tier=base` 轻量索引，后台补详情，每 10 秒轮询 | 前端、`bin/cli.mjs` |
| 详情到达前有空窗 | 懒加载有中间态 | 构建期 transform 改成明确载入提示 | `vite.config.mjs` |
| 无服务或无数据 | 静态壳或空账号 | 保持空壳并保留真实状态，不显示假数据 | `app/api-shim.js` |
| 上游要求服务端 delta | 本项目没有服务端增量源 | `delta` 固定返回 null，让上游退回本地快照差分 | DIFFERENCES 已知项 |
| 服务商数值与重建值混淆 | 两种口径来源不同 | 会话文件里已落盘的 prompt/output 作为实际值单独显示，不向供应商请求；按约 4 字符 ≈ 1 token 加固定开销重建的组成项标为估算 | README |
| 页脚仍写 DeepSeek Harness tokenMeter | 上游 i18n 的 `footer` 原文描述内置 tokenMeter 与供应商上报，与本移植版的数据来源不符，构建期此前没有改写它 | 新增 `native-token-footer-transform`，八种语言统一改写为本地固定密度估算与会话落盘用量；README 同步同一口径 | `vite.config.mjs`、`README.md` |
| WorkBuddy 归档会话无法识别 | 归档会话正文 JSONL 仍在 `~/.workbuddy/projects` 下照常采集，但“已归档”状态只存在会话库的 `status='archived'`，看板原来是写死 `archived:false`、归档计数 0、“仅看归档”直接返回空 | 采集时只读查会话库取归档 id 集合，`toTimeline` 给会话打 `archived` 标记；shim 按标记筛选与计数，概览卡显示“已归档” | `bin/lib/transcript.mjs`、`bin/collect.mjs`、`app/api-shim.js` |
| 归档 6 个却显示 2 个 | 概览默认时间窗是最近 30 天，上游把 `archivedScoped` 当成“含归档 N”副标题；6 个归档里只有 2 个落在该窗口，状态本身没错 | 归档计数改为全量归档会话数，同时保留 `archivedInRange` 记录窗口内数量；“仅看归档”不再被默认时间窗截断，显式选的某一天/日历仍然生效 | `app/api-shim.js` 的 `rowMatchesScope`、`summaryValue` |

## 五、界面、几何与系统交互

| 边界情况 | 原因 | 解决方案 | 落点 |
| --- | --- | --- | --- |
| 长列表撑破卡片、翻页器被挤走 | 上游组件自身高度策略 | `vh` 固定视口、内部滚动、同行 flex stretch，多出高度由列表视口吸收 | `app/shell.css` |
| 翻页器和列表底之间空隙过大 | 卡片高度被分页器撑开 | 翻页器贴卡片底，列表与翻页器只留 6px；`margin-top:0` | `app/shell.css` |
| 浏览器列与时间线底部不齐 | 两列卡片结构不同 | 前端读取两者 bottom 差值写 CSS 变量，卡片结构变化后复查 | `app/main.jsx` |
| 页面底部往上滚反复跳回底部 | Chromium 滚动锚定叠加虚拟列表 scrollTop 补偿 | CSS 对滚动容器设 `overflow-anchor:none`；构建期 transform 把锚点补偿限制为 force 刷新时才执行 | `app/shell.css`、`vite.config.mjs`、两处 dist |
| 时间线详情出现多余横纵滚动条 | 宿主层曾给 `.lc-detail` 加 168px 高度上限，`overflow-y:auto` 让 `overflow-x` 计算成 auto，摘要行的负边距又制造横向溢出 | 取消高度上限，详情自然展开；内容本身是单行摘要加图例，高度有界 | `app/shell.css`、两处 dist |
| 缩放时卡顿 | ResizeObserver 自激 | 只观察时间线卡片并用 rAF 节流 | `app/main.jsx` |
| 跨日或超长会话时长难读 | 原生格式会出现 `94d` 之类 | 时间戳按浏览器语言本地化，活跃时长用无限 `H:MM:SS`，空闲超过 30 分钟不计 | `app/main.jsx` |
| Token 口径看不出结果和调用各占多少 | 上游 toolCalls 分片 | 拆成 toolResults 与 toolCalls 两行 | `app/main.jsx` |
| 上下文堆叠条总量与窗口总量不符 | 分类缩放方式不一致 | 五类按最大余数法缩放 | `app/main.jsx` |
| 轨迹页入口失效 | 上游依赖宿主能力 | 整页删除，bundle 不留入口残留 | `vite.config.mjs` |
| 提示词前后缀设置无效 | WorkBuddy/CodeBuddy 没有对应宿主接口 | 设置项从八语言移除，构建期清理对应 key，上游源文件不改 | `app/main.jsx`、`vite.config.mjs` |
| 日历弹层随滚动漂移 | portal 挂在 body | 改成锚定触发器旁的 inline panel | `app/main.jsx` |
| `.md` 等后缀点击无反应 | 系统弹隐藏的“选择程序”框 | 前 8KB 嗅探，纯文本走 `notepad.exe` | `bin/cli.mjs` |
| 文件夹窗口不可见 | `windowsHide:true` 把 explorer 也隐藏了 | 打开目录时不传隐藏窗口参数 | `bin/cli.mjs` |
| 含 `&`、`%`、`+` 的附件路径被截断 | URL 被双重解码 | 附件地址只做单层 `searchParams.get('path')` 解码 | `bin/cli.mjs` |
| 路径不存在却静默跳转 | 前端无法判断 | 明确返回失败并提示用户 | `bin/cli.mjs`、`app/main.jsx` |
| 八种语言文案缺失 | 新增说明未同步 | 每个新增 key 在八语言字典全部补齐 | `app/main.jsx` |
| 插件信息被普通改动带偏 | frontmatter 展示字段敏感 | 不随普通 UI 改动调整，署名与上游链接保留 | `SKILL.md`、adapters、COMPLIANCE |

## 六、积分、账号与同人校验

| 边界情况 | 原因 | 解决方案 | 落点 |
| --- | --- | --- | --- |
| 浏览器未登录 WorkBuddy | 余额接口拿不到登录态 | 按来源降级到快照或本地记录，并明确写出来源和“未登录”，不空着让人猜 | `credits.mjs`、设置页说明 |
| 桌面端还登录但浏览器没登 | 两个登录态彼此独立 | 桌面进程 token 路径仍可取实时余额，不受浏览器影响 | `credits.mjs` |
| 积分接口 401 被误报成超时 | 辅助脚本吞掉 HTTPError 后无输出，外层 deadline 先触发 | 辅助脚本只输出结构化错误（状态码与非敏感声明），采集器保留真实原因并写进日志和设置页说明 | `live-credits.py`、`credits.mjs`、`collect.mjs` |
| 虚拟机只有 WorkBuddy 却拿到 `app_type=codebuddy` 的 token | 两个桌面端共用同一套 Keycloak 客户端标识，不能据此判定凭证来源；这类 token 本身有效，实测同 token 带桌面端 UA 时接口返回 200 | 不再按 `aud/app_type` 预筛 JWT，改为收集所有未过期 token，按声明去重后逐类尝试；错误摘要回传各类声明分布 | `live-credits.py`、`credits.mjs` |
| 内存 token 有效却拿到 401/403 | APISIX 网关用 `User-Agent` 识别桌面客户端；缺 UA 时即便 Bearer 正确也返回 403，缺 `X-User-Id` 时返回 401 | 辅助脚本固定带 `User-Agent: WorkBuddy/1.0`（实测可通过）与 `X-User-Id`；路径用不带 `/v2` 的 `/billing/meter/get-user-resource-summary` | `live-credits.py` |
| 换机器后所有 token 全部 401，宿主机同一套代码却成功 | 桌面客户端的 `X-User-Id` 来自 `GET /console/accounts` 返回的 `account.uid`（请求拦截器注入），不是 JWT 的 `sub`；宿主机上两者恰好一致，VM 上不一致，导致每次请求都带错用户 id | 先用同一 token 调 `/console/accounts` 取真实 uid（优先个人账号），用它作 `X-User-Id`；该接口 401/403 的 token 直接跳过省一次请求；仅在网络/解析失败时回退 JWT `sub`；成功与错误摘要都回传 uid 来源便于诊断是否生效 | `live-credits.py` |
| 桌面端 Electron Cookie 库无法只读读取 | WorkBuddy 运行时独占锁住 `app/session/Network/Cookies`，Edge/Chrome 路径在该机器上不存在 | 保持现有降级，不伪造余额；日志明确写出已尝试的凭证类型，便于区分“类型不对”与“没有凭证” | `browser-cookie.mjs`、`live-credits.py` |
| 一机多号 | token、浏览器 Cookie、本地库可能属于不同人 | 两侧账号都转成 SHA-256 key，只留尾号四位；key 不同就不并列余额和本机消耗，写清原因，本机其他账号消耗排除 | `credits.mjs` 的 `attachIdentity` |
| 一号多机（含云端） | 本地库只记这台机器 | 文案改成“本机累计消耗”，注明不含其他设备和云端 | 八语言字典 |
| 余额和本机消耗不是同一个人 | 强校验未通过 | 删掉 `history`，改写 `localOnly` 与明确原因，绝不默认关联 | `credits.mjs` |
| 快照没有账号标识 | 过期快照复用时无法校验 | 快照只存 key 和尾号；旧快照没有核对字段时按“尚未核对”，不并列消耗 | `credits.mjs`、前端兼容 |
| 后台轮询后同人状态从 same 变 mismatch、账号尾号消失 | 缓存命中重新核对时只传哈希 key，没把快照 `account.tail` 一起传进去，尾号被清空；key 若再对不上就显示 mismatch | 缓存与快照两条路径都把 `account.key` 和 `account.tail` 一起传给 `attachIdentity`；key 命中时尾号缺失用本机记录的尾号兜底，真不一致时两边尾号都写出来 | `credits.mjs`、`bin/collect.mjs` |
| 采集报“积分接口超时”但网关其实返回 401 | 辅助脚本单次超时 12s、最多 40 次尝试，叠加约 7s 内存扫描，撞破 Node 采集器 20s deadline，进程被掐断前没输出结构化错误 | 辅助脚本自带 14s 总预算、单次请求 4s 且不超过剩余预算，预算耗尽提前停；错误摘要回传扫描/总耗时与预算状态，日志直接显示时间分布 | `live-credits.py`、`credits.mjs` |
| 慢机器上扫描预算过早截断，token 有效却全 401 | 全量扫 10 个进程约 18.6s；旧逻辑扫 9s、抓到 12 个就退出，正则上限 1500 字符把约 1658 字符的真实 token 截断，外层 20s deadline 又短于内部 30s 超时。不是 token 类型错、不是过期、也不是 uid 错 | 扫描预算 9→25s、请求 5→8s；正则放宽到 4000 并允许 `%`，去掉 12 个提前退出；token 按 `/realms/copilot` + `aud=account` 优先排序；外层 deadline 20→42s、内部超时 30→38s（`cli.mjs` 的显式值同步改）；errors 为空仍输出结构化 scan 错误 | `live-credits.py`、`collect.mjs`、`credits.mjs`、`bin/cli.mjs` |
| 一次失败刷新把页面积分清零 | 401/超时后 `loadCredits` 返回 remaining=0、balanceKnown=false 的降级对象，`collect` 无条件写进 `credits.json` 和 `live-index.json`，覆盖掉原本有效的真实快照；看板只读 live-index，于是积分归零 | 降级结果不再覆盖有效快照：本机快照以 `api:snapshot` 复用，保留原值和原 updatedAt 并标注非实时；只有真实 API 响应才写成实时来源 | `credits.mjs` 的 `reuseSnapshot`、`collect.mjs` 的 `loadCreditsCached` |
| 同账号换机器被拒、不同账号同机器被放行 | machineKey 把“机器”当身份：克隆包在别的机器上 key 不同，于是自己的余额也读不到；反过来换账号登录同一台机器，key 相同就冒用了上个账号的余额 | 快照身份改为账号：从 `sessions.user_id`（当前会话优先，其次最近活跃，再退回 `storage/user-<uid>`）派生 key，快照 `account.key` 必须等于当前账号 key；同账号跨机器可复用，异账号同机器拒绝，旧的无 key 快照一律拒绝 | `credits.mjs` 的 `currentAccountId`/`snapshotBelongsHere`、`reuseSnapshot`、`collect.mjs` |
| 快照复用被冒充成实时数据 | 旧逻辑复用快照时沿用 `api:desktop-live` 的 origin 文案（"实时数据"），用户无法分辨余额是刚取的还是几小时前的 | 复用统一改标 `api:snapshot`，界面显示"本机上次成功获取的积分快照（非实时）"，并优先展示快照时间；`balanceKnown` 保留 true 但来源诚实 | `credits.mjs`、`app/main.jsx`、两处 dist |
| CLI 实时覆盖绕过校验 | overlay 曾把本机全量消耗无条件写回 history | `overlayLiveSpend` 和缓存命中分支都复用 `attachIdentity` | `bin/cli.mjs` |
| 完全无数据 | 未登录、无凭证、无本地库 | 显示“余额不可用”，不编造数字 | `credits.mjs` |
| 云端无桌面进程也无本地库 | 只能靠显式配置 | 拿不到就明确写无可用积分数据 | `credits.mjs` |
| 自动凭证属于敏感实现 | 绕过常规凭证输入界面 | 两条路径都写进 SECURITY/COMPLIANCE，提供 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 一键关闭 | SECURITY、COMPLIANCE |
| 积分被当成货币 | 单位含义不同 | 明确是积分，不用 DeepSeek 模型价格解释 bdy 费用数字 | README、DIFFERENCES |
| 排错时误敲命令触发采集 | 未知参数曾落到 `all` 分支 | 新增只读 `status`，未知参数直接报错退出，不再隐式采集 | `bin/cli.mjs` |

## 七、合规、署名与发布

| 边界情况 | 原因 | 解决方案 | 落点 |
| --- | --- | --- | --- |
| 本机会话、文件、凭据外传 | 隐私红线 | 解析展示全在本机，唯一出站是积分余额只读查询，服务只监听回环 | SECURITY、COMPLIANCE |
| Token/Cookie 落盘或写日志 | 敏感凭据不得留存 | token 只用于本次查询，不落盘、不写日志、不外传 | `live-credits.py`、`browser-cookie.mjs` |
| 读写与本项目无关的浏览器站点 | 越界访问 | 只匹配 workbuddy.cn 域名 Cookie，只读不写回 | `browser-cookie.mjs` |
| 隐蔽驻留或伪装系统组件 | 合规红线 | 计划任务显式注册，失败打印原因；`keepalive off` 可彻底删除 | `autostart.mjs`、COMPLIANCE |
| 修改上游源码规避版权 | Apache-2.0 署名义务 | `upstream/` 逐字节保留，改动放在宿主层、shims 和构建期 transform | NOTICE、UPSTREAM |
| 鲸鱼娘与腾讯 buddy 形象 | 前者来自上游 Apache-2.0，后者著作权归腾讯 | 保留鲸鱼娘并注明来源，不使用 buddy 美术素材 | COMPLIANCE、NOTICE |
| 广告法极限词和失真宣传 | 沿用上游表述会失真 | 按 WorkBuddy/CodeBuddy 真实身份表述，不照搬上游背书文案 | README、COMPLIANCE |
| 强传染性 license 的第三方插件 | 合规风险 | 移植前一票否决清单审查，通过才移植 | COMPLIANCE |
| 真实会话/积分快照进公开仓库 | 发布包可能被误传 | `.gitignore` 排除 `app/data/` 真实数据、运行态文件和目录配置，发布前逐项检查 | `.gitignore`、PUBLISHING |
| 绿色包与仓库边界不清 | 源码要小、绿包要全 | 仓库带源码、上游快照、两套运行时和空桩；绿色包额外带预构建 bundle | README、PUBLISHING |
| 文档里留旧口径 | 多次改动后容易过期 | 十份文档整体重写并逐项回代码审计，发布清单复查 | PUBLISHING 文档一致性 |

## 不承诺与已知不等价

以下不是“已解决的边界”，而是明确不提供或无法保证的部分，不能在文档或界面里说成已经具备：

1. 系统提示词前后缀不生效，设置项已移除。
2. `delta` 固定为 null，不是服务端增量。
3. 手动强制刷新是全量扫描，不适合频繁点击。
4. 内置 Python 是固定版本的标准库快照，升级 Python 小版本需重新核对依赖闭包。
5. 浏览器列与时间线底部对齐依赖 JS 写 CSS 变量，卡片结构变化需复查。
6. 计划任务注册依赖 Windows 权限，不保证任意电脑绝对常驻。
7. 安装技能前就已改走且产品不留痕的旧会话目录无法自动恢复。
8. 积分不是货币，本机累计不含云端和其他设备。
9. 系统文件打开只在本机有效，网页部署不具备该能力。
10. 不支持 macOS、Linux 和纯浏览器部署。

结论：判断一个新情况是不是边界，先看它会不会让界面显示不属于当前账号或当前机器的数据、会不会把本机数据带出本机、会不会让包在未装运行时的电脑上起不来。三条都过了，才按普通功能处理。
