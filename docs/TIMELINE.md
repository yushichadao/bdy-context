# 更新记录
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

按日期从新到旧排列。每个日期一张表格，类型格合并，后面按行为逐行列出。类型合并为六类：新增（含新增能力与交付物）、删除、优化（含改进、重构与本地化）、修复、安全（含合规边界）、文档。仓库迁移、改名、fork、备份、仓库设置重建不列入，反复打包、界面微调、环境折腾、临时脚本也不列入。当前能力看 [README](../README.md)，与上游的设计差异看 [DIFFERENCES](./DIFFERENCES.md)，边界与已知限制看 [EDGE-CASES](./EDGE-CASES.md)。


## 2026-12-23

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="2">优化</td><td>项目版本随上游同步到 v0.99.0，技能包代号同步到 0.99.0；对外名称统一为 WorkBuddy Code，目录、进程名、环境变量与日志路径等固定技术键值保持兼容</td><td>与上游客户端 5.1.0 的品牌一致，已有会话与采集路径不受影响</td></tr>
<tr><td>八语界面、文档、落地页、Wiki 与发布说明同步新名称与版本，重新生成绿色包与技能包哈希</td><td>两处下载入口与安装器校验值一致</td></tr>
<tr><td>修复</td><td>采集器 writeAtomic 的临时文件名加入自增序号，并发写详情时不再共用同一临时名</td><td>消除重复详情项引发的 rename ENOENT 竞态，主快照不再中断</td></tr>
</table>

## 2026-12-05

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="2">优化</td><td>WorkBuddy Code 上下文上限改为按会话实际模型自适应，从 IDE 日志读取模型窗口档位，并按会话聚合最新原生用量</td><td>与 WorkBuddy 的能力口径对称，上限随会话模型变化</td></tr>
<tr><td>重建修复后的 0.90.1 包并同步哈希，技能包代号递增到 0.90.6</td><td>项目版本继续随上游保持 0.90.1，技能内部版本与交付物一一对应</td></tr>
<tr><td rowspan="14">修复</td><td>恢复上游 settings 状态初始化，消除 0.90.0/0.90.1 首次打开时的 <code>state is not defined</code> 报错</td><td>设置页与前端界面恢复正常</td></tr>
<tr><td>Cookie 解密子进程改为隐藏窗口，不再反复弹出 PowerShell</td><td>后台刷新与守护重启时桌面不再被打扰</td></tr>
<tr><td>原生用量按会话只取最新记录，避免把嵌入的旧用量文本误判为当前值</td><td>上下文占用显示与 WorkBuddy Code 原文一致</td></tr>
<tr><td>WorkBuddy 桌面主进程改名为 <code>WorkBuddy-app.exe</code> 后，凭证扫描覆盖新旧 WorkBuddy 与 CodeBuddy CN 进程名</td><td>积分恢复为真实接口余额，不再只显示本机累计消耗</td></tr>
<tr><td>更新检查在 GitHub API 偶发超时时先重试一次，再降级到 releases/latest 页面，不再直接报离线</td><td>短暂网络抖动不再误报无法连接，离线与未发布状态仍如实提示</td></tr>
<tr><td>更新检查增加自有服务器更新源，优先从官网下载页读取版本，服务器不可达时回退 GitHub</td><td>两个源任一可用即可发现新版，国内直连不再依赖 GitHub</td></tr>
<tr><td>绿色包五个 .bat 统一 UTF-8 控制台代码页与 CRLF 换行，中文输出不再乱码；启动时检测管理员权限并自动提权，手册写明必须以管理员身份运行</td><td>计划任务注册失败原因可读，权限不足有明确指引</td></tr>
<tr><td>保活启动脚本改为 UTF-16LE 带 BOM 编码，中文路径不再被 WSH 按 ANSI 解成乱码，避免 80070002 找不到 node.exe</td><td>中文目录下的计划任务也能正常拉起巡检</td></tr>
<tr><td>WorkBuddy Code 会话积分改为汇总每轮所有模型调用的 rawUsage.credit，不再只取每次轮次中最大的一次调用；free 额度的 original_credit 按官网消耗明细记 0，不计入实际扣费</td><td>21.9M 令牌会话从 36.20 积分修正为 578.15 积分，与 WorkBuddy Code 官网消耗明细口径一致</td></tr>
<tr><td>WorkBuddy Code 用户消息改为识别 system-reminder 结束标签后的正文，不再只认 user_query 标签，恢复“最后消息”预览与用户消息归类</td><td>WorkBuddy Code 会话卡片重新显示最后一条真实提问</td></tr>
<tr><td>采集端按子会话首请求时间与 spawn 时间建立一对一映射，任务负责人、父子连线与状态共用同一份结果</td><td>不再出现“未分配”、按未配对顺序虚配或 11/11 全“进行中”</td></tr>
<tr><td>协作任务空筛选态按可见项计数与显示，并为 pending 加 8 秒兜底</td><td>空面板不再显示“正在载入编队详情…”和自相矛盾的 0/11</td></tr>
<tr><td>顶栏会话按钮在看子会话时显示父会话与子会话标题，下拉加“返回父会话……”快捷项</td><td>能看清当前所在会话并一键返回父会话</td></tr>
<tr><td>清理八语上游品牌串，任务负责人区重复的“在系统中打开”合并为“打开会话”，协作任务卡片按内容收缩</td><td>界面术语与 bdy 一致，空白不再被强行撑开</td></tr>
<tr><td>文档</td><td>补记 2026-12-05 的修复与发布信息，Release 说明与两处落地页口径同步</td><td>更新记录与实际发布内容一致</td></tr>
</table>

## 2026-12-04

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td>新增</td><td>受控同步上游 0.90.1：Session 面板的 Context 卡片可整体显示或隐藏，折叠改为带过渡动画，折叠命令行显示命令描述</td><td>界面行为与上游 0.90.1 对齐，原版新增设置完整保留</td></tr>
<tr><td>优化</td><td>版本号统一升级到 0.90.1，构建宏、八语文档与发布包口径一致</td><td>本地版本继续与上游同步</td></tr>
<tr><td rowspan="2">修复</td><td>近 7 天图表按主机当天归档，避免浏览器日期与主机不一致时少算一天</td><td>远程或容器环境下日期轴与统计口径一致</td></tr>
<tr><td>侧栏文件活动与上下文事件列表滚动不再回弹</td><td>窄面板下向上滚动位置稳定</td></tr>
<tr><td>文档</td><td>八语 README、Wiki、更新记录与两处落地页同步到 0.90.1</td><td>各入口版本与下载链接一致</td></tr>
</table>

## 2026-12-01

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="2">新增</td><td>受控同步上游 0.90.0，合入上下文区块折叠、子智能体数量、步骤里程碑标记与 Delta 整行按钮</td><td>会话面板行为与上游 0.90.0 对齐，宿主适配保持最小</td></tr>
<tr><td>读取 WorkBuddy Code 原生 context-usage 记录，纳入其中的 skills 技能 token 占比与真实上下文占用</td><td>WorkBuddy Code 会话显示自身记录的用量与技能占比，不再只靠文本长度估算</td></tr>
<tr><td>优化</td><td>版本号统一升级到 0.90.0，构建宏、文档与发布包口径一致</td><td>本地版本继续与上游同步</td></tr>
<tr><td>修复</td><td>修正更新提示与边界文档中关于 WorkBuddy Code 技能支持的过时表述，改为 WorkBuddy / WorkBuddy Code 均可更新技能</td><td>对外口径与实际支持能力一致</td></tr>
</table>

## 2026-11-30

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="2">新增</td><td>受控同步上游 0.89.0，合入会话上下文组件、步骤序列与时间线吞吐率、缓存命中指标</td><td>能力与上游同源，本地积分与文案适配保留</td></tr>
<tr><td>版本号统一升级到 0.89.0，构建宏、文档与发布包口径一致</td><td>本地版本不再与上游不一致</td></tr>
<tr><td rowspan="2">优化</td><td>按原版界面形态收敛，移除本 fork 自行加上的上下文摘要卡片，只保留必要的宿主适配</td><td>界面与原版 0.89.0 一致，不做额外改造</td></tr>
<tr><td>用新版下载站替换 GitHub Pages 旧首页，仓库 Website、README、Wiki、Issue 模板与 Release 正文的官网链接统一指向 cub3d-editor.cn/bdy-context/</td><td>GitHub 与官网呈现一致，访客从任意入口都进入同一新版站点</td></tr>
</table>

## 2026-11-29

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="4">新增</td><td>创建 Wiki 首页并初始化 <code>.wiki.git</code>，推送 8 个页面</td><td>Home、Quick Start、Features、Credits and Tokens、FAQ、Security and Privacy、Development、Links 全部齐全</td></tr>
<tr><td>增加 CodeQL 工作流与分析配置</td><td>Code scanning 从 Needs setup 变为已配置，按 push、PR、每周一运行</td></tr>
<tr><td>重制演示视频为 1920×1080、11 章自动导览、中文字幕、VP9 编码</td><td>552 帧 46 秒，完整覆盖总览、Token、当前上下文、时间线、浏览器、事件、文件命令、编队、洞察、设置、回到总览</td></tr>
<tr><td>新增 <code>LICENSE_zh.md</code>，完整翻译 Apache 2.0 并声明以英文原文为准</td><td>中文读者可读，法律效力仍以英文原文为准</td></tr>
<tr><td rowspan="3">优化</td><td>统一演示链接指向官网 <code>#demo</code>，正文不再写死版本号</td><td>入口一致，版本随发布更新</td></tr>
<tr><td>完成 11 份文档 × 8 语言共 88 份，中文主文件无后缀，外语加语言后缀</td><td>全部文档可切换语言，代码、路径、命令、代号不翻译</td></tr>
<tr><td>为开发手记、更新记录与 8 个 Wiki 页面补齐七语版本，共 70 份译文</td><td>仓库内全部说明文档支持八语言</td></tr>
<tr><td>修复</td><td>按上下文归档 12 条 CodeQL 告警：10 条来自内置标准库，2 条为项目代码的 SHA-1 缓存校验与 <code>JSON.parse</code> 本地媒体路径解码</td><td>开放告警归零，理由写入 SECURITY.md，源码不改以维持同源性</td></tr>
<tr><td rowspan="2">安全</td><td>把 <code>bin/runtime/python/</code>、<code>upstream/</code>、<code>dist/</code>、<code>node_modules/</code> 排除出分析范围</td><td>内置 CPython 与上游快照不再产生误报</td></tr>
<tr><td>根 <code>LICENSE</code> 与 <code>LICENSE_zh.md</code> 附录补齐原作者版权行，同步八语发布检查项</td><td>来源署名完整，许可证附件与检查口径一致</td></tr>
<tr><td rowspan="2">文档</td><td>新增本更新记录并加入 README 导航</td><td>GitHub 访客可以从首页进入</td></tr>
<tr><td>各语言 README 补上新增文档导航与许可证英文为准声明</td><td>首页可直达新文档与许可证译文</td></tr>
</table>

## 2026-11-28

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="2">新增</td><td>加入更新提示链路：服务端检查 releases/latest、1 小时缓存、失败给出手动更新路径</td><td>插件信息卡能看到更新状态，角标与跳转一致，不再显示假版本号</td></tr>
<tr><td>加入归档会话识别：只读读取已归档会话，计数按全量归档</td><td>6 个归档会话在“仅显示已归档”中完整列出，默认时间窗不再漏掉</td></tr>
<tr><td>删除</td><td>删除十份文档中的重复段落，重复内容归到唯一出处</td><td>文档总行数下降，链接全部可解析</td></tr>
<tr><td rowspan="5">优化</td><td>从上游 0.88.0 只移植 7 个时间线缩放文件，只合并两行文案</td><td>获得缩放能力，不破坏本地积分与文案改造</td></tr>
<tr><td>统一版本口径：<code>package.json</code> 作为唯一来源，构建宏与服务端兜底都从它派生</td><td>文档改用动态徽章，不再手抄版本号</td></tr>
<tr><td>放宽余额扫描预算，让超时参数真正生效，token 按账号优先排序</td><td>跨机器失败路径不再是笼统超时</td></tr>
<tr><td>把快照身份从机器 id 改为账号 key，只有同账号才复用</td><td>同号异机器可用，异号同机器不混用</td></tr>
<tr><td>把产品名定为“上下文看板”，代号 <code>bdy-context</code> 八语言不翻译</td><td>界面按语言显示对应译名，插件信息卡显示“上下文看板 (bdy-context v…) ”</td></tr>
<tr><td rowspan="4">修复</td><td>修正跨机器取余额全部 401：真实客户端的 <code>X-User-Id</code> 来自 <code>/console/accounts</code> 的 <code>account.uid</code>，不是 JWT 的 <code>sub</code></td><td>先解析账号 uid 再请求，失败才回退 JWT；跨机同号可用</td></tr>
<tr><td>修正刷新失败把余额清零：无效快照不再覆盖有效数据，保留 <code>failureReason</code></td><td>取数失败时仍显示本机上次成功快照，并标明非实时</td></tr>
<tr><td>修正把取数失败一律说成“未登录”的文案</td><td>改为“账户余额暂不可用”，原因如实来自 <code>failureReason</code></td></tr>
<tr><td>纠正 Token 页脚口径：“估算”是本地启发式，“实际”是本机会话已落盘的用量</td><td>八语言统一改写，并加构建期断言</td></tr>
<tr><td>安全</td><td>升级 Vite 与 esbuild 修复 11 项依赖告警，重建绿色包</td><td>开放依赖告警归零</td></tr>
<tr><td>文档</td><td>全文重写并去重十份文档，统一结构</td><td>链接全部可解析</td></tr>
</table>

## 2026-11-27

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="3">新增</td><td>加入 <code>status</code> 只读命令，未知参数报错退出</td><td>查看服务、端口、pid、保活与快照状态时不触发采集</td></tr>
<tr><td>加入构建期 transform 命中统计与必需清单</td><td>任何一条改写未命中就中止构建</td></tr>
<tr><td>加入 guard 版本指纹自愈</td><td>代码更新后守护进程自行重建服务，无需会话里手动重启</td></tr>
<tr><td>删除</td><td>去掉对原宿主右侧边栏的依赖</td><td>文件与目录改由系统程序打开，文案同步改为“在系统中打开”，不再留下无效按钮</td></tr>
<tr><td rowspan="5">优化</td><td>让会话目录跟随产品自身配置与会话库记录，并记住配置变更前的历史位置</td><td>不再靠猜测扫描目录</td></tr>
<tr><td>把保活改为项目自带的常驻守护与启动项</td><td>技能删除后能自行清理启动器</td></tr>
<tr><td>收敛列表视口与翻页器几何</td><td>每页 50 条，翻页器固定在卡片底部，列表保持大视口内部滚动</td></tr>
<tr><td>把列表按时间倒序，悬停显示真实时间，相对时间改为活跃时长口径</td><td>长时间空档不再被算作执行时长</td></tr>
<tr><td>让时间戳按界面语言走 BCP47 地区格式</td><td>中文、英文、日文、德文等各自遵循本地习惯，相对秒表不受影响</td></tr>
<tr><td rowspan="6">修复</td><td>修复设置页下拉浮层被下一行按钮盖住</td><td>抬升祖先层叠上下文，而不是只抬浮层</td></tr>
<tr><td>修复后台命令恒为 0</td><td>解析 <code>run_in_background</code> 并在采集、投影各层透传，真实 283 条后台命令能显示</td></tr>
<tr><td>修复文件点击后没有反应</td><td>非 JSON 响应不再被静默吞掉，改为明确提示</td></tr>
<tr><td>修复文件夹窗口打不开</td><td>去掉 explorer 的 <code>windowsHide</code>，文件夹由资源管理器正常显示</td></tr>
<tr><td>修复含 <code>&amp;</code>、<code>%</code>、<code>+</code> 的路径打不开</td><td>查询参数只解码一次，不再把文件名截断</td></tr>
<tr><td>修复 <code>.md</code> 等无关联后缀打不开</td><td>按内容嗅探，纯文本交给记事本，目录和二进制交给系统程序</td></tr>
<tr><td>文档</td><td>按当前代码重写十份发布文档，把 AI 入口说明统一为一条固定命令</td><td>避免 AI 误拼命令或误解保活机制</td></tr>
</table>

## 2026-11-26

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="5">新增</td><td>在绿色包内置 Node 22 与精简 Python 3.14，含标准库、依赖 DLL 与许可文件</td><td>目标机器不需要额外安装运行环境</td></tr>
<tr><td>把刷新拆成实时权威层、历史分析层、余额基线层</td><td>自动刷新快且准，手动刷新负责校准</td></tr>
<tr><td>加入字节级增量解析：缓存按文件指纹与字节偏移，只处理新增完整行</td><td>未变化会话零读写，刷新耗时不再随会话变长线性增长</td></tr>
<tr><td>加入积分同人校验：账号 key 与尾号，只有账号一致才合并展示</td><td>一机多号、一号多机都不会混用余额</td></tr>
<tr><td>增加 <code>docs/EDGE-CASES.md</code> 汇总七类边界情况与十条已知不等价</td><td>边界有单一权威文档</td></tr>
<tr><td>删除</td><td>从公开包移除本机真实数据、开发残留与绝对路径元数据</td><td>公开副本不含个人会话与本机路径</td></tr>
<tr><td rowspan="3">优化</td><td>清理旧构建产物，只保留入口可达闭包</td><td>资源目录从 275 个文件降到 31 个</td></tr>
<tr><td>把慢机器的总预算改为扫描与请求两段独立预算</td><td>不会再因为扫描耗时耗光请求预算而静默退出</td></tr>
<tr><td>把保活改为 Node 常驻守护，配合登录启动项</td><td>服务异常后自动拉起，技能被删后自动卸载</td></tr>
<tr><td rowspan="4">修复</td><td>修复上滚被反复拉回底部</td><td>关闭浏览器滚动锚定，并把列表补偿限制在数据刷新时执行</td></tr>
<tr><td>修复 401 被误报为“接口超时”</td><td>失败原因跨进程结构化回传状态码与非敏感声明</td></tr>
<tr><td>修正 401 真正根因是网关按 User-Agent 识别桌面客户端</td><td>不再按 aud/app_type 预筛凭证，带正确请求头后拿到真实余额</td></tr>
<tr><td>修复缓存命中后账号尾号消失、状态误报为不一致</td><td>快照分支补传尾号</td></tr>
<tr><td rowspan="2">安全</td><td>加入凭证自动读取开关，在 COMPLIANCE.md 写明数据边界</td><td>可一键关闭进程内存与浏览器 Cookie 自动读取</td></tr>
<tr><td>清理公开副本中的本机路径、个人会话与绝对位置元数据</td><td>交付物不携带开发者本机信息</td></tr>
</table>

## 2026-11-25

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="6">新增</td><td>在命令、事件、文件三处加入统一分页器，每页 50 条</td><td>长列表可翻页，短页不产生空白</td></tr>
<tr><td>加入后台增量采集与断点续传</td><td>打开看板先监听端口，再在后台采集，页面不再长时间等待</td></tr>
<tr><td>加入头像与媒体附件读取：图片缩略图、视频附件卡、本机媒体路由</td><td>会话里的输出内容可直接预览</td></tr>
<tr><td>加入产品筛选：两者、仅 WorkBuddy、仅 WorkBuddy Code</td><td>按会话真实存储位置判定产品，不按工作目录猜测</td></tr>
<tr><td>在顶部加入采集进度显示，空闲时恢复刷新按钮</td><td>用户能看出是在刷新还是已同步</td></tr>
<tr><td>加入命令语法高亮，修正命令返回值与模型名称</td><td>展开命令能看到真实输出、退出码与耗时，不再显示 unknown</td></tr>
<tr><td rowspan="2">优化</td><td>生成本地加载页，消除首屏空白闪烁</td><td>加载期间显示进度，挂载后自动移除</td></tr>
<tr><td>把会话数据分层：详情按需加载，轻量索引供首屏轮询</td><td>首屏体积明显下降，详情缺失时会重试或用真相源兜底</td></tr>
<tr><td rowspan="4">修复</td><td>修复首帧因投影缺字段触发全局错误边界、整页变“重试”卡</td><td>注入前补齐安全空值，不改动上游和索引结构</td></tr>
<tr><td>修复工具定义展开提示“日志中未找到完整内容”</td><td>工具头与系统正文使用不同 seq，不再互相覆盖</td></tr>
<tr><td>修复会话下拉显示“无时间”</td><td>去掉越界时间戳哨兵，前端也拒绝无效 Date</td></tr>
<tr><td>修复采集卡死并让看板永久停止更新</td><td>网络请求加超时、采集加阶段进度与看门狗</td></tr>
</table>

## 2026-11-24

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="3">新增</td><td>加入 <code>base-index.json</code> 两级索引与轻量 <code>/live</code> 层</td><td>首屏读基础数据，深层再补，源码仓库不携带本机数据</td></tr>
<tr><td>纳入云端会话元数据（后续版本不再默认写入）</td><td>有云端记录时不再显示为空</td></tr>
<tr><td>修正时间条真实分段与统计口径</td><td>横轴与提示使用同一累计时间轴</td></tr>
<tr><td>删除</td><td>不再用本地增量改写账户余额</td><td>余额只取接口快照，避免推算失真</td></tr>
<tr><td rowspan="4">优化</td><td>跟进上游到当前主线，逐条验证构建期锚点</td><td>42 个锚点全部存活，产品改造未被打断</td></tr>
<tr><td>归一化宽窄屏布局：窄屏横排、固定滚动窗、统一卡片间距</td><td>不再出现横向溢出和卡内大片空白</td></tr>
<tr><td>逐条平移上游纯样式修复，不动逻辑重构</td><td>保持与上游视觉接近，同时不破坏已有改造</td></tr>
<tr><td>把一次刷新拆成三种成本不同的数据，历史解析改为字节级增量</td><td>自动刷新与手动刷新职责不再重复</td></tr>
<tr><td rowspan="2">修复</td><td>修复树状图把累计上下文当成单节点重复累加</td><td>每请求一个节点，统计与界面一致</td></tr>
<tr><td>修复耗时卡“其他开销”占比过高</td><td>按真实工具配对计时，占比下降</td></tr>
</table>

## 2026-11-23

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="2">新增</td><td>确定绿色包形态：内置 Node、空数据桩、三个批处理入口</td><td>解压即用，不需要用户安装环境</td></tr>
<tr><td>补齐技能发布元信息、图标与版本描述</td><td>可安装为 WorkBuddy / WorkBuddy Code 技能</td></tr>
<tr><td rowspan="2">删除</td><td>删除适配层自加的时区设置</td><td>原版没有该功能，改为始终使用本机时区</td></tr>
<tr><td>停止插件调研，删除相关调研目录与候选清单</td><td>后续只打磨本看板</td></tr>
<tr><td rowspan="2">优化</td><td>覆盖主题滚动条</td><td>深色主题下不再出现粗亮系统滚动条</td></tr>
<tr><td>补齐八语言适配层字典</td><td>设置项、标签、采集阶段与署名全部跟随语言切换</td></tr>
<tr><td rowspan="3">修复</td><td>修复非法时区值导致整页崩溃、时区切换无效、空会话被误计</td><td>白名单、广播刷新、跳过零事件文件</td></tr>
<tr><td>修复子 Agent 消息只显示一条硬编码文本</td><td>按原版语义解析真实消息，64 个子会话中 42 个显示完整正文</td></tr>
<tr><td>修复三个入口开关能保存但不生效</td><td>在宿主层同步可见性，隐藏后自动落到可见页</td></tr>
<tr><td rowspan="3">安全</td><td>加入凭证自动读取开关</td><td>关闭后零自动凭证访问</td></tr>
<tr><td>新增 COMPLIANCE.md 明确功能红线、数据边界、凭证路径与一票否决清单</td><td>后续任何改造先过合规闸</td></tr>
<tr><td>去掉插件信息卡中“最佳”“⭐”等极限词，保留上游署名与原版图标</td><td>既是 WorkBuddy / WorkBuddy Code 技能，不再挂 DSH 宣传语</td></tr>
</table>

## 2026-11-22

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="5">新增</td><td>打通真实积分接口，从本机桌面登录态取当前账号余额</td><td>余额来自官方只读接口，不再是写死的快照</td></tr>
<tr><td>按上游契约重建上下文浏览器</td><td>系统提示词与工具定义显示真实正文，可展开核对</td></tr>
<tr><td>按原版结构重做设置页</td><td>使用上游插件信息卡，调试内容移出首屏</td></tr>
<tr><td>统一凭证链与诚实降级</td><td>无可用凭证时显示余额不可用与本机累计消耗</td></tr>
<tr><td>为命令、事件、文件加入统一分页与会话菜单</td><td>长列表都有翻页控件</td></tr>
<tr><td>删除</td><td>删除写死的余额快照与调试性设置项</td><td>取数失败时如实降级，不伪造余额</td></tr>
<tr><td>优化</td><td>把费用语义整体改为积分语义</td><td>界面、统计与事件都按积分表达，不再显示法币价格</td></tr>
<tr><td rowspan="3">修复</td><td>修复树状图“其余一千多项”、耗时卡其他开销过高、缓存命中出现双倍百分号</td><td>统计与上游口径一致</td></tr>
<tr><td>修复日期范围切换无反应</td><td>预设字符串与自定义日期都按上游窗口语义处理</td></tr>
<tr><td>修复会话下拉自动漂移</td><td>选中态从数组下标改为会话 id</td></tr>
</table>

## 2026-11-21

<table>
<tr><th>类型</th><th>行为</th><th>结果</th></tr>
<tr><td rowspan="3">新增</td><td>加入零依赖 Node 命令与技能入口</td><td>可在本机读取两家宿主的会话记录</td></tr>
<tr><td>保留上游许可证原文并增加署名说明</td><td>Apache-2.0 义务与改编声明齐全</td></tr>
<tr><td>加入一键打开、停止与健康检查</td><td>本地浏览器可直接打开看板</td></tr>
<tr><td>删除</td><td>废弃自绘单文件看板方案</td><td>改为原样保留上游界面文件，通过宿主层适配数据</td></tr>
<tr><td rowspan="2">优化</td><td>把动画与滚动条恢复上游默认</td><td>交互行为与原版一致</td></tr>
<tr><td>从 dsh-context 插件改造为 WorkBuddy / WorkBuddy Code 本地上下文看板</td><td>保留上游界面骨架，替换宿主、数据源、费用语义和系统交互</td></tr>
<tr><td rowspan="3">修复</td><td>修复会话标题异常、子 Agent 全部合并、反斜杠路径丢失、请求数截断</td><td>默认范围扩大到 365 天与 600 会话，标题与路径正常</td></tr>
<tr><td>修复模型切换全是问号、事件面板为空、统计卡全零</td><td>从原始记录还原注入、切换、耗时与工具统计</td></tr>
<tr><td>修复步骤详情空白、趋势图模式切不回</td><td>修正 seq 契约与默认总览开关</td></tr>
</table>
