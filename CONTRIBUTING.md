# 贡献指南

欢迎提交问题、文档修正与代码改进。参与本项目即表示你同意贡献内容按 Apache License 2.0 提供。

## 开发约定（红线）

- **不要直接编辑 `upstream/` 下的任何文件。** 上游源码快照按 Apache-2.0 原样保留，是署名与许可义务的一部分。需要改变界面行为/文案时，通过 `vite.config.mjs` 的构建期 transform、`shims/` 替身或 `app/` 宿主适配层实现，并同步更新 `docs/DIFFERENCES.md`。
- 不要改写上游许可证、`NOTICE.md` 中的署名，也不要把 bowenliang123 的上游作品宣称为本项目原创。
- 任何新增的数据访问都必须先过 [COMPLIANCE.md](./COMPLIANCE.md) 第一节的功能红线：不访问他人数据、不破解授权、不外传隐私、无后门遥测。
- 移植第三方插件前先过 `COMPLIANCE.md` 第四节的一票否决清单，并保留对方许可证与署名；强传染性协议（如 GPL）需单独评估并隔离。
- 文案按 WorkBuddy / CodeBuddy 的真实身份表述，不用“最佳/最强/第一/顶级”等极限词，不沿用上游“最佳 DSH 上下文插件”一类失真宣传。

## 本地开发

```bash
npm install                # 仅在需要重新构建前端时
npm run build              # Vite 构建，产物写入 dist/web/
node bin/cli.mjs collect --days 365 --limit 600
node bin/cli.mjs serve --port 4178
```

`bin/runtime/node.exe` 是绿色包内置的 Node 22 运行时；开发时也可用系统 Node（建议 22+）。`dist/web/` 的 bundle 不进源码仓库，绿色包单独打包时再带上 `dist/web/assets/`。

## 提交前检查

- [ ] 未改动 `upstream/` 文件；`README.md` 中记录的树哈希仍匹配。
- [ ] 新增/修改的 transform 有明确用途注释，且不会因为上游结构变化而静默失效；最好加匹配命中数断言。
- [ ] 版本口径统一为 v0.87.1，插件信息卡、SKILL 元信息与文档一致。
- [ ] 未把真实会话、积分明细、Cookie、Token、`*.tmp-*` 或 `node_modules` 加入版本控制。
- [ ] 涉及用户可见行为的改动同步更新 `README.md` / `SKILL.md` / `docs/`。
- [ ] 涉及安全或数据边界的改动同步更新 `SECURITY.md` 与 `COMPLIANCE.md`。

## 文档

发布相关的完整检查清单见 [docs/PUBLISHING.md](./docs/PUBLISHING.md)；源项目与许可说明见 [docs/UPSTREAM.md](./docs/UPSTREAM.md)，本项目说明见 [docs/PROJECT.md](./docs/PROJECT.md)，与原版的差异见 [docs/DIFFERENCES.md](./docs/DIFFERENCES.md)。
