# 贡献指南

欢迎提交问题、文档修正和代码改进。参与本项目即表示你同意贡献内容按 Apache License 2.0 提供。

## 开发红线

- 不要直接编辑 `upstream/` 下的任何文件。上游源码快照按 Apache-2.0 原样保留，是署名与许可义务的一部分。需要改变界面行为或文案时，通过 `vite.config.mjs` 的构建期 transform、`shims/` 替身或 `app/` 宿主适配层实现，并同步更新 `docs/DIFFERENCES.md`。
- 不要改写上游许可证或 `NOTICE.md` 中的署名，也不要把 bowenliang123 的上游作品宣称为本项目原创。
- 新增数据访问前先过 `COMPLIANCE.md` 的功能红线：不访问他人数据、不破解授权、不外传隐私、无后门遥测。
- 移植第三方插件前先过 `COMPLIANCE.md` 的一票否决清单，并保留对方许可证与署名。强传染性协议需单独评估并隔离。
- 文案按 WorkBuddy / CodeBuddy 的真实身份表述，不用广告法极限词，不沿用上游失真宣传。

## 本地开发

```bash
npm install                # 仅在需要重新构建前端时
npm run build              # Vite 构建，产物写入 dist/web/
node bin/cli.mjs collect --days 365 --limit 600
node bin/cli.mjs serve --port 4178
```

`bin/runtime/node.exe` 是绿色包内置的 Node 22 运行时，开发时也可用系统 Node 22 或更高版本。`dist/web/assets/` 不进源码仓库；发布 Release 时再带上当前构建产物。

不要在 AI 会话里代跑采集命令。采集是 CLI 和巡检的职责，避免把本机会话处理挂到会话进程树上。

## 提交前检查

- [ ] 未改动 `upstream/` 文件，`docs/PUBLISHING.md` 里的树哈希仍匹配。
- [ ] 新增或修改的 transform 有明确用途注释，不会因为上游结构变化而静默失效，最好带匹配命中数断言。
- [ ] 版本口径统一为 v0.87.1。
- [ ] 未把真实会话、积分明细、Cookie、Token、tmp 文件或 node_modules 加入版本控制。
- [ ] 涉及用户可见行为的改动同步更新 README、SKILL 元信息和 docs。
- [ ] 涉及安全或数据边界的改动同步更新 SECURITY.md 与 COMPLIANCE.md。
- [ ] 前端改动已重新构建，且 Release 包里的 bundle 与 `dist/web/index.html` 引用一致。

## 文档

发布检查见 `docs/PUBLISHING.md`，上游信息见 `docs/UPSTREAM.md`，本项目说明见 `docs/PROJECT.md`，与原版的差异见 `docs/DIFFERENCES.md`，运行机制见 `docs/OPERATIONS.md`。
