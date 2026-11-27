# 本项目

本文说明 bdy-context 的定位、能力、运行方式与许可。上游信息见 [UPSTREAM.md](./UPSTREAM.md)，与原版的差异见 [DIFFERENCES.md](./DIFFERENCES.md)，合规边界见 [COMPLIANCE.md](../COMPLIANCE.md)。

## 定位

| 项目 | 内容 |
| --- | --- |
| 对外产品名 | 上下文（Context） |
| 内部名称 | bdy-context，用作技能名、目录名和命令名 |
| 版本 | 0.87.1，跟随上游，不另起版本线 |
| 维护者 | yushichadao |
| 仓库 | https://github.com/yushichadao/bdy-context |
| 许可证 | Apache License 2.0，Copyright 2026 yushichadao |
| 上游 | bowenliang123 的 dsh-context v0.87.1，Apache-2.0 |
| 支持范围 | Windows 桌面上的 WorkBuddy / CodeBuddy |

本项目是独立运行的本地上下文看板。它把 WorkBuddy / CodeBuddy 在本机生成的 JSONL 会话映射成上游 Timeline 数据格式，复用上游前端组件与 CSS，再套上自己的宿主外壳、采集器和 API 层。它不需要 DeepSeek Harness，也不要求目标机器安装 Node、npm 或 Python——内置 Node 22 与 Python 3.14 运行时随包提供，均不依赖系统 PATH 或注册表。

## 核心能力

- 上下文洞察：统计、Token 环形图、当前上下文堆叠条、趋势、浏览器、事件、文件活动、命令执行、编队与洞察。
- 数据源适配：默认收集最近 365 天、最多 600 个会话。子 Agent 请求并入父会话，编队视图保留完整消息。扫描根目录跟随产品配置和会话库，不靠 AI 猜目录。
- 积分口径：历史消耗按请求归属到本地数据库记录，余额调用官方只读接口，取不到时显示不可用。
- 绿色免安装：Release 包内置 Node 22 与精简 Python 3.14 运行时、采集器、积分助手和预构建看板；源码仓库可用 npm 重建前端。
- 本机性：会话、文件、命令、凭据只在本机处理，不外传。唯一出站请求是余额查询。
- 运维：`open` 一键采集、起服务、开浏览器；`stop` 停服务；`keepalive` 管理 Windows 计划任务保活。

## 运行方式

Windows 下双击 `打开看板.bat`，或：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` 缺少本机快照时先采集，再后台启动服务。已有快照直接复用，服务运行期间按 transcript 变化做增量刷新。端口占用时自动换端口，存活的旧服务会被复用。所有进程都以 detached 方式启动，不挂在调用方终端上。

其他命令：

```bash
node bin/cli.mjs stop                       # 停止后台服务
node bin/cli.mjs keepalive on|off|status    # 管理 Windows 计划任务保活
node bin/cli.mjs serve --port 4178          # 前台服务
node bin/cli.mjs collect --days 365         # 只采集数据
node bin/cli.mjs install --target both      # 安装为原生技能
node bin/cli.mjs uninstall --target both    # 卸载技能与保活
```

完整参数和凭证优先级见 [README.md](../README.md) 与 [OPERATIONS.md](./OPERATIONS.md)。

## 目录结构

| 路径 | 作用 |
| --- | --- |
| `upstream/` | 上游源码快照，原样保留，不直接编辑 |
| `shims/` | 上游私有依赖的最小替身 |
| `app/` | 宿主外壳、数据注入、页面内 API 应答与设计变量 |
| `adapters/` | WorkBuddy / CodeBuddy 原生技能与命令 |
| `bin/` | 采集器、CLI、巡检、系统打开；`bin/runtime/node.exe` 为内置 Node，`bin/runtime/python/` 为内置 Python 与积分助手依赖 |
| `dist/web/` | 静态入口；bundle 由 npm run build 生成，随 Release 提供 |
| `docs/` | 上游、项目、差异、运维与发布文档 |
| `*.bat` | Windows 一键打开、停止、保活、安装 |
| `LICENSE` / `NOTICE.md` | 本项目许可证、上游归属与改动说明 |
| `COMPLIANCE.md` | 合规红线、数据边界与凭证读取约束 |
| `SKILL.md` / `README.md` | AI 技能入口与用户文档 |

## 许可与第三方组件

- 本项目：Apache License 2.0，全文见根目录 `LICENSE`。
- 上游 dsh-context：Apache License 2.0，Copyright 2025 bowenliang123，全文见 `upstream/LICENSE`。署名与改动说明见 [NOTICE.md](../NOTICE.md)。
- Node.js 运行时：`bin/runtime/node.exe` 随仓库和 Release 提供，许可证见 `bin/runtime/NODE-LICENSE`。
- Python 运行时：`bin/runtime/python/` 随仓库和 Release 提供，只含积分助手用到的标准库与 pywin32 扩展，许可证见该目录下的 `LICENSE.txt` 与 `site-packages/win32/License.txt`。
- 构建期依赖：React、Vite、Tailwind CSS、Shiki 等只在修改前端并重新构建时需要，不随绿色包分发 `node_modules`。
- 图标资源：WorkBuddy / CodeBuddy / 腾讯云标识为本地展示用素材；上游鲸鱼娘随上游作品保留，不作为本项目自有商标。

## 已知边界

- 上游的 `promptPrefix` / `promptSuffix` 没有 WorkBuddy / CodeBuddy 宿主注入接口，相关设置项已从设置页移除，构建期 transform 会校验清理结果。
- 手动强制刷新走全量重扫，自动路径才是增量。
- 构建期 transform 依赖对上游源码的字符串或正则匹配，上游升级后需逐项校验。
- 积分余额的自动凭证路径属于敏感实现，可用 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 关闭。
- 计划任务注册依赖当前用户的 Windows 权限；失败时 CLI 会打印原因，手动打开看板不受影响，但本项目不承诺任意电脑绝对常驻。
- 安装技能之前就已改走、且产品没有留下痕迹的旧会话目录无法自动恢复，需要用户显式补一行 `session-roots.txt` 或给一次 `--roots`。
