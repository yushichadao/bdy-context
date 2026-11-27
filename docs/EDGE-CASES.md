# 边界情况与解决方案总表

本文把散落在 README、DIFFERENCES、OPERATIONS、SECURITY、COMPLIANCE 和历次修复中的边界情况集中到一处，按“现象 / 原因 / 处理方式 / 落点”列清。这里只讲已经遇到并解决的，以及明确声明不承诺的部分。上游身份见 [UPSTREAM.md](./UPSTREAM.md)，验证口径见 [PUBLISHING.md](./PUBLISHING.md)。

校对日期：2026-11-27。适配版本 v0.87.1。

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
| 服务商数值与重建值混淆 | 两种口径来源不同 | 报告的 prompt/output 作为实际值单独显示，重建组成项标为估算 | README |

## 五、界面、几何与系统交互

| 边界情况 | 原因 | 解决方案 | 落点 |
| --- | --- | --- | --- |
| 长列表撑破卡片、翻页器被挤走 | 上游组件自身高度策略 | `vh` 固定视口、内部滚动、同行 flex stretch，多出高度由列表视口吸收 | `app/shell.css` |
| 翻页器和列表底之间空隙过大 | 卡片高度被分页器撑开 | 翻页器贴卡片底，列表与翻页器只留 6px；`margin-top:0` | `app/shell.css` |
| 浏览器列与时间线底部不齐 | 两列卡片结构不同 | 前端读取两者 bottom 差值写 CSS 变量，卡片结构变化后复查 | `app/main.jsx` |
| 页面底部往上滚反复跳回底部 | Chromium 滚动锚定叠加虚拟列表 scrollTop 补偿 | CSS 对滚动容器设 `overflow-anchor:none`；构建期 transform 把锚点补偿限制为 force 刷新时才执行 | `app/shell.css`、`vite.config.mjs`、两处 dist |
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
| 一机多号 | token、浏览器 Cookie、本地库可能属于不同人 | 两侧账号都转成 SHA-256 key，只留尾号四位；key 不同就不并列余额和本机消耗，写清原因，本机其他账号消耗排除 | `credits.mjs` 的 `attachIdentity` |
| 一号多机（含云端） | 本地库只记这台机器 | 文案改成“本机累计消耗”，注明不含其他设备和云端 | 八语言字典 |
| 余额和本机消耗不是同一个人 | 强校验未通过 | 删掉 `history`，改写 `localOnly` 与明确原因，绝不默认关联 | `credits.mjs` |
| 快照没有账号标识 | 过期快照复用时无法校验 | 快照只存 key 和尾号；旧快照没有核对字段时按“尚未核对”，不并列消耗 | `credits.mjs`、前端兼容 |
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
