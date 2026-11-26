# 公开发布准备

本文汇总 GitHub 公开发布前需要核对的文档、口径、隐私边界与产物清单。项目当前的文档体系如下：

| 文件 | 角色 |
| --- | --- |
| `README.md` | 门面文档：产品定位、快速开始、命令、目录、许可 |
| `SKILL.md` | AI 技能调用说明（WorkBuddy / CodeBuddy 原生技能入口） |
| `LICENSE` | 本项目 Apache-2.0 全文与版权声明 |
| `NOTICE.md` | 上游归属与适配层改动清单（Apache-2.0 第 4 条义务） |
| `COMPLIANCE.md` | 合规红线、数据边界、凭证读取约束（事实上的安全策略） |
| `SECURITY.md` | 安全与隐私问题的对外说明、报告渠道 |
| `CONTRIBUTING.md` | 开发与贡献约定，尤其是“不得改 upstream/”的护栏 |
| `docs/UPSTREAM.md` | 源项目 dsh-context 身份、许可与署名义务 |
| `docs/PROJECT.md` | 本项目定位、能力、运行方式与许可 |
| `docs/DIFFERENCES.md` | dsh 原版与 bdy 适配版逐维度差异 |
| `docs/OPERATIONS.md` | 启动方式、鲁棒性、停止方式与用法 |
| `docs/PUBLISHING.md` | 本文：发布检查清单 |

## 本次清点（2026-11-26）

本次清点只读检查，未采集、未删除任何数据。结论是文档口径已按 dsh 的宣传结构整理，但工作副本还不是可直接打包的状态。

| 项目 | 清点结果 | 发布动作 |
| --- | --- | --- |
| 支持范围 | Windows + WorkBuddy / CodeBuddy；文档已不再宣称跨平台 | 保持 |
| 主文档 | `README.md`、`docs/PROJECT.md`、`docs/OPERATIONS.md`、`docs/UPSTREAM.md` 已按 dsh 的提问式卡片结构整理 | 保持 |
| 插件信息 | `vite.config.mjs` 的副标题仍为“WorkBuddy / CodeBuddy 上下文洞察插件”，`SKILL.md` 与 adapters 文案未改 | 保持 |
| `app/data/` | 共 753 MB；`sessions.json` 411,891,949 字节，`details/` 2108 个文件，含本机真实会话与积分快照 | 发布包必须排除，只留空桩 |
| `dist/web/` | 共 19 MB；`index.html` 当前引用 `index-Ddt7YR_r.js` 与 `index-V4_beAM2.css` | 绿色包只保留当前引用的 bundle |
| 旧 bundle | `assets/` 仍有 7 个 `index-*.js` 与 6 个 `index-*.css` | 打包前清理未被 `index.html` 引用的版本 |
| 内置运行时 | `bin/runtime/node.exe` 87,074,816 字节，附 `NODE-LICENSE` | 随绿色包分发 |
| 上游快照 | `upstream/` 216 个文件，含 215 个源文件与 `LICENSE` | 不改写，按树哈希核验 |
| 保活 | 启动项有效，服务在 4178 运行；巡检当前为 stopped | 保持，打开看板时按需拉起巡检 |
| 版本 | `package.json`、`SKILL.md`、界面与文档均为 0.87.1 | 保持 |
| Git | 当前目录未初始化 git，无法用 `git status` 自检 | 发布前初始化后逐项核对 |

## 发布前检查清单

### 许可与署名

- [ ] 根 `LICENSE` 为 Apache-2.0 全文，版权行写 `Copyright 2026 yushichadao (bdy-context)`。
- [ ] `upstream/LICENSE` 保持原样，含 `Copyright 2025 bowenliang123`。
- [ ] `NOTICE.md` 完整列出上游归属与适配层改动；插件信息卡/设置页仍可见原作者与上游仓库链接。
- [ ] 根 `README.md`、各文档与 SKILL 元信息均写“dsh-context移植版”，不宣称官方授权或背书。
- [ ] 未使用腾讯 buddy 美术素材；上游鲸鱼娘仅作为上游作品的一部分保留，不作为本项目商标宣称。

### 版本口径

- [ ] `package.json`、`SKILL.md`、`vite.config.mjs` 版本常量、`README.md`、`NOTICE.md` 与插件信息卡统一为 v0.87.1。
- [ ] 构建后抽检 `dist/web/assets/index-*.js`，确认无 v0.87.0 / 1.0.0 等旧版本字符串残留。
- [ ] 抽检三个主 tab 为“上下文 / 编队 / 洞察”，无轨迹页残留（bundle 检索 `轨迹`、`traj`、`Trajectory`）。

### 隐私与敏感实现

- [ ] `.gitignore` 排除 `app/data/live-index.json`、`base-index.json`、`sessions.json`、`credits.json`、`details/` 与运行态文件（`.bdy-server.json`、`.bdy-guard.*`、`.bdy-stopped`）。
- [ ] 仓库与发布包中不含任何真实会话正文、积分明细、Cookie、Token、浏览器数据库或 `*.tmp-*`。
- [ ] `COMPLIANCE.md` 与 `SECURITY.md` 已如实说明两条自动凭证读取路径（桌面进程内存、浏览器 Cookie），并提供 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 关闭方式。
- [ ] README 明确“会话/文件/凭据不出本机，唯一出站请求是积分余额只读查询”。

### 产物与体积

- [ ] 源码仓库不含 `node_modules/`，也不含 `dist/web/assets/` 构建 bundle；源码可经 `npm install && npm run build` 重建。
- [ ] `app/data/` 只保留 `sessions.js` 空运行时壳；`sessions.json`、`live-index.json`、`base-index.json`、`credits.json` 与 `details/` 一律不进源码仓库和绿色包。
- [ ] 绿色免安装包另行打包：需包含 `bin/runtime/`（Node 22 + `NODE-LICENSE`）、预构建 `dist/web/`（含 assets）与全部脚本/bat；发布 Release 时作为附件提供。
- [ ] 不含 `dist/web/assets` 里历次构建遗留的旧 `index-*.js`（当前仅保留 `index.html` 引用的那一份）。
- [ ] `upstream/` 树哈希与 README 记录一致（215 个源文件，另有 `LICENSE`；哈希 `c11c276e319474c9f11a478263c197de4e0fe19e197555b95594289583788828`）；不得为了“清理”而改写上游文件。

### 文档一致性

- [ ] “上游 UI 完全未改”“四个 tab”“四个分页器”“包含轨迹页”等过期表述已清除。
- [ ] 设置页已移除不生效的前缀/后缀设置项，8 个语种的 5 个相关 i18n key 也已清理（`promptSettingsRemovalTransform()` 带断言）；抽检当前 bundle 中 `settings.group.prompt`、`settings.promptHint`、`settings.promptPrefix`、`settings.promptSuffix`、`settings.promptPlaceholder` 均为 0。
- [ ] 手动刷新 `--full` 与自动增量路径的区别已告知。
- [ ] 文档按 dsh 的宣传结构组织，但不照搬“官方推荐”“排名”“下载量”或第三方背书；本项目只表述为 dsh-context移植版。
- [ ] 文档明确只适配 Windows + WorkBuddy / CodeBuddy，首次运行必须采集本机数据，发布包不带任何人的既有快照。
- [ ] 所有文档链接可解析，中文文案无广告法极限词（最佳/最强/第一/顶级）。

## 建议的发布步骤

项目当前尚未初始化 git 仓库。公开发布时可参考：

```bash
git init
git add -A
git status --short          # 逐项核对：不应出现会话数据、Token、tmp 文件、node_modules
git commit -m "bdy-context: WorkBuddy / CodeBuddy 上下文看板（dsh-context移植版）"
git remote add origin https://github.com/yushichadao/bdy-context.git
git push -u origin master
```

打 Release 时附绿色包（含预构建产物与内置运行时），并在发布说明中列出：本项目 Apache-2.0、上游 dsh-context v0.87.1 Apache-2.0 与作者 bowenliang123、数据只在本机处理、两条可选凭证路径及其关闭开关。

## 后续维护

- 上游升级：先按 `docs/UPSTREAM.md` 的建议为 23 个 transform 增加匹配命中断言，再逐页比对产物；不要直接改 `upstream/` 源码来适配。
- 收到安全/隐私报告：按 `SECURITY.md` 的流程处理，优先评估是否触碰 `COMPLIANCE.md` 第一节的功能红线。
- 新增第三方插件移植：先过 `COMPLIANCE.md` 第四节的一票否决清单，保留其原始许可证与署名，不把别人的代码据为己有。
