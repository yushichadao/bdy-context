# 贡献指南

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

欢迎提交问题、文档修正和代码改进。参与本项目即表示你同意贡献内容按 Apache License 2.0 提供。提交前请先读合规边界 [COMPLIANCE.md](./COMPLIANCE.md) 和发布检查 [PUBLISHING.md](./docs/PUBLISHING.md)。

## 开发红线

- 不直接编辑 `upstream/` 下的任何文件。上游快照按 Apache-2.0 原样保留，是署名与许可义务的一部分。要改变界面行为或文案，走 `vite.config.mjs` 的构建期 transform、`shims/` 替身或 `app/` 宿主适配层，并同步更新 [DIFFERENCES.md](./docs/DIFFERENCES.md)。
- 不改写上游许可证或 [NOTICE.md](./NOTICE.md) 中的署名，不把 bowenliang123 的上游作品宣称为本项目原创。
- 新增数据访问前先过 [COMPLIANCE.md](./COMPLIANCE.md) 的负面红线：不访问他人数据、不破解授权、不外传隐私、无后门遥测。
- 移植第三方插件前先过合规文档的一票否决清单，保留对方许可证与署名。强传染性协议需单独评估并隔离。
- 文案按 WorkBuddy / WorkBuddy Code 的真实身份表述，不用广告法极限词，不沿用上游失真宣传。
- 不在 AI 会话里代跑采集。采集是 CLI 和巡检的职责，避免把本机会话处理挂到会话进程树上。

## 本地开发

```bash
npm install                # 仅在需要重新构建前端时
npm run build              # Vite 构建，产物写入 dist/web/
node bin/cli.mjs collect --days 365 --limit 600
node bin/cli.mjs serve --port 4178
```

`bin/runtime/node.exe` 是随包内置的 Node 22 运行时，开发时也可用系统 Node 22 或更高版本。绿色包日常运行不需要 `node_modules`；`dist/web/assets/` 构建产物不进版本控制，发布 Release 时由构建生成并随包提供。

涉及会话根目录的改动集中在 `bin/lib/transcript.mjs`：产品配置目录、配置工作空间、会话库 cwd、本机历史记忆和用户显式配置共用一套规范化和去重，同步出口给 watcher，异步出口给采集。不要把根目录逻辑拆到多个文件里各写一份。

## 提交前检查

- [ ] 除受控移植的例外文件外未改动 `upstream/`，[PUBLISHING.md](./docs/PUBLISHING.md) 里的树哈希仍匹配（当前 217 个文件）。
- [ ] 新增或修改的构建期 transform 有明确用途注释，上游结构变化时会显式暴露，而不是静默失效。
- [ ] 版本号只在 `package.json` 的 `version` 改动；界面角标、文档与 Release 都从它派生，不在正文手写具体版本。
- [ ] 未把真实会话、积分明细、Cookie、Token、tmp 文件或 `node_modules` 加入版本控制。
- [ ] 涉及用户可见行为的改动同步更新 README、三处 SKILL 入口正文和 docs；frontmatter 里的插件展示信息不动。
- [ ] 涉及安全或数据边界的改动同步更新 [SECURITY.md](./SECURITY.md) 与 [COMPLIANCE.md](./COMPLIANCE.md)。
- [ ] 前端改动已重新构建，`dist/web/index.html` 引用的 bundle 在绿色包里存在。
- [ ] 所有文档相对链接可解析，旧版入口、旧版列表高度和旧版发布边界的说法都已清干净。

## 文档分工

| 文档 | 写什么 |
| --- | --- |
| [README.md](./README.md) | 门面与导航，不重复运行细节 |
| [PROJECT.md](./docs/PROJECT.md) | 定位、身份、能力、边界与许可总览 |
| [OPERATIONS.md](./docs/OPERATIONS.md) | 启动、保活、停止、排错、采集、凭证与系统打开的唯一权威 |
| [DIFFERENCES.md](./docs/DIFFERENCES.md) | 与原版的逐项差异 |
| [EDGE-CASES.md](./docs/EDGE-CASES.md) | 边界情况与不承诺项总表 |
| [UPSTREAM.md](./docs/UPSTREAM.md) | 上游身份、许可义务与升级流程 |
| [PUBLISHING.md](./docs/PUBLISHING.md) | 发布清单、树哈希与仓库边界的唯一权威 |
| [SECURITY.md](./SECURITY.md) / [COMPLIANCE.md](./COMPLIANCE.md) | 安全隐私与合规红线 |
