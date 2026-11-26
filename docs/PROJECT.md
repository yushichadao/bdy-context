# 本项目：上下文看板（bdy-context）

本文说明 `bdy-context` 的定位、能力、运行方式与许可。上游项目信息见 [UPSTREAM.md](./UPSTREAM.md)，与 dsh 原版的差异见 [DIFFERENCES.md](./DIFFERENCES.md)，合规边界见 [COMPLIANCE.md](../COMPLIANCE.md)。

## 定位

| 项目 | 内容 |
| --- | --- |
| 对外产品名 | 上下文（Context） |
| 内部名称 | bdy-context（技能名、目录名、命令名） |
| 版本 | 0.87.1（与原项目保持一致，不另起版本） |
| 维护者 | yushichadao |
| 仓库 | https://github.com/yushichadao/bdy-context |
| 许可证 | Apache License 2.0，Copyright 2026 yushichadao |
| 上游 | bowenliang123 的 dsh-context v0.87.1（Apache-2.0） |
| 支持范围 | Windows 桌面上的 WorkBuddy / CodeBuddy，不作为跨平台插件发布 |

本项目是一个独立运行的本地上下文看板。它回答一个问题：你的 Agent 正在携带什么、它如何获得这些内容、它如何使用这些内容。

做法是把 WorkBuddy / CodeBuddy 在本机生成的 JSONL 会话映射成上游 `ContextTimeline` 数据格式，复用上游前端组件与 CSS，再套上自己的宿主外壳与 API 层。它不需要 DeepSeek Harness 客户端，也不要求目标机器安装 Node、npm 或 Python。发布包只带空桩数据；首次运行必须采集本机会话与积分，不能携带任何人的既有快照。

## 核心能力

- **上下文洞察**：上下文统计、Token 环形图、当前上下文占用堆叠条、上下文趋势、上下文浏览器、事件、文件活动、命令执行、编队（子 Agent 家族）与洞察页；看板内可切换显示 WorkBuddy / CodeBuddy / 两者。
- **数据适配**：默认收集最近 365 天、最多 600 个会话。子 Agent 的请求并入父会话的时间线与统计，但在项目/编队视图中保留完整消息；项目列表不把子 Agent 单列。
- **积分口径**：历史消耗从 `~/.workbuddy/workbuddy.db` 的 `session_usage.credit_json` 按 `conversationRequestId` 归属到每次模型请求；账户余额调用 workbuddy.cn 官方只读接口。取不到就显示不可用，不编造数字。
- **绿色免安装**：随包内置 `bin/runtime/node.exe`（Node 22，许可证见 `bin/runtime/NODE-LICENSE`）、采集器与预构建 `dist/web/`；采集器只用 Node 内置模块，日常使用不需要 `node_modules`。
- **本机性**：会话、文件、命令、凭据等数据只在本地解析与展示，不上传；唯一的出站请求是积分余额的只读查询。
- **运维**：`open` 一键采集 + 后台起服务 + 打开浏览器；`stop` 停止服务；`keepalive` 提供登录自启与常驻巡检（Windows 注册启动项，其它平台仅巡检）。

## 快速开始

Windows 下双击 `打开看板.bat`，或：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` 在缺少本机快照时先采集，再后台起服务并打开浏览器；已有本机快照会直接复用，服务运行期间按 transcript 变化做增量刷新。端口占用时自动改端口，复用存活的旧服务，并以 detached 进程立即返回。其它命令：

```bash
node bin/cli.mjs stop                       # 停止后台服务
node bin/cli.mjs keepalive on|off|status    # 开机保活
node bin/cli.mjs serve --port 4178          # 前台服务（实时刷新）
node bin/cli.mjs collect --days 365         # 只采集数据
node bin/cli.mjs install --target both      # 安装为 WorkBuddy / CodeBuddy 原生技能
```

完整参数与凭证来源优先级见 `README.md` 与 `SKILL.md`。

## 目录结构

| 路径 | 作用 |
| --- | --- |
| `upstream/` | 上游 dsh-context 源码快照，原样保留，不直接编辑 |
| `shims/` | 上游私有依赖的最小替身（UI primitives、workspace path、cost 等） |
| `app/` | 独立宿主外壳、数据注入、页面内 API 应答与设计变量 |
| `adapters/` | WorkBuddy / CodeBuddy 各自的原生技能与命令 |
| `bin/` | 采集器、CLI、巡检；`bin/runtime/` 为内置 Node 运行时 |
| `dist/web/` | 预构建看板静态产物 |
| `docs/` | 发布文档：源项目、本项目、版本差异、发布检查 |
| `*.bat` | Windows 一键打开 / 停止 / 保活 / 安装 |
| `LICENSE` / `NOTICE.md` | 本项目许可证、上游归属与改动说明 |
| `COMPLIANCE.md` | 合规红线、数据边界与凭证读取约束 |
| `SKILL.md` / `README.md` | AI 技能调用说明、用户与开发者文档 |

## 许可与第三方组件

- **本项目**：Apache License 2.0，全文见根目录 `LICENSE`，版权归 yushichadao（2026）。
- **上游 dsh-context**：Apache License 2.0，Copyright 2025 bowenliang123，全文见 `upstream/LICENSE`。署名与改动说明见 `NOTICE.md`。
- **Node.js 运行时**：`bin/runtime/node.exe` 随包提供，许可证见 `bin/runtime/NODE-LICENSE`。
- **构建期依赖**：React 18.3.1、Vite 7.3.1、Tailwind CSS 4.3.3、Shiki 4.6.x、zod 4.6.6 等，仅在修改前端源码并重新构建时需要（`npm install && npm run build`）；不随绿色包分发 `node_modules`。
- **图标资源**：`codebuddy-logo.svg` / `workbuddy-logo.svg` / `tencentcloud-logo.svg` 为本地展示用标识；上游鲸鱼娘形象随上游作品保留，不作为本项目自有商标（详见 `COMPLIANCE.md`）。

## 已知边界（发布时须如实告知）

- 上游的 `promptPrefix` / `promptSuffix` 设置在本项目里没有 WorkBuddy / CodeBuddy 宿主注入接口，改了不会改变本机会话的系统提示词。该设置项已从设置页整体移除，8 个语种字典里的 5 个相关 key（共 40 处）也一并清理（构建期 `promptSettingsRemovalTransform()`，带匹配失败断言）；`upstream/` 源文件未改。
- 手动强制刷新走 `--full` 全量重扫 transcript；自动路径才是增量。
- 构建期 transform 依赖正则匹配上游源码，上游升级后需按 [UPSTREAM.md](./UPSTREAM.md) 的方法逐项校验，避免出现静默失效。
- 积分余额的两条自动凭证路径（桌面进程内存读取、浏览器 Cookie 读取）属于敏感实现，可用 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 一键关闭；完整边界见 `COMPLIANCE.md`。
