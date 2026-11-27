# GitHub 发布准备

本文记录源码仓库与绿色 Release 包的边界，以及公开发布前的检查清单。仓库地址是 https://github.com/yushichadao/bdy-context ，许可证为 Apache-2.0。

## 当前状态（2026-11-27）

| 项目 | 状态 |
| --- | --- |
| Git | 本地仓库已初始化，有连续提交记录；远端为 origin / https://github.com/yushichadao/bdy-context.git |
| 分支 | 本地使用 main，发布时 `git push -u origin main` |
| 版本 | `package.json`、`SKILL.md`、界面与文档统一为 0.87.1 |
| 支持范围 | Windows + WorkBuddy / CodeBuddy，不宣称跨平台 |
| 会话数据 | `app/data/` 只保留 `sessions.js` 空运行时壳，无 live-index、credits、details |
| 构建产物 | 源码仓库忽略 `dist/web/assets/`；Release 绿色包必须带上当前 bundle |
| 内置运行时 | `bin/runtime/node.exe` 与 `NODE-LICENSE` 随 Release 提供 |
| 上游快照 | 215 个源文件，另有 `LICENSE`；树哈希见下文 |
| 保活 | Windows 计划任务实现，代码已完成；实际注册依赖用户权限 |

上游树哈希按“相对路径 + 文件内容”计算：`b4ced60c24144a77efa177c398ca5a892eb4cfe69b0844a2e195dc0f2f892b20`。核验命令：

```bash
python - <<'PY'
from pathlib import Path
import hashlib
root = Path('upstream')
files = sorted(
    [p for p in root.rglob('*') if p.is_file() and p.name != 'LICENSE'],
    key=lambda p: p.relative_to(root).as_posix(),
)
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(root).as_posix().encode('utf-8'))
    h.update(p.read_bytes())
print(len(files), h.hexdigest())
PY
```

预期输出为 `215 b4ced60c24144a77efa177c398ca5a892eb4cfe69b0844a2e195dc0f2f892b20`。

## 仓库与 Release 的边界

源码仓库要小、干净、可重建：

- 不包含 `node_modules/`。
- 不包含 `app/data/live-index.json`、`base-index.json`、`sessions.json`、`credits.json`、`details/` 或 `*.tmp-*`。
- 不包含 `.bdy-server.json`、`.bdy-guard.pid`、`.bdy-guard.log`、`.bdy-stopped`。
- 不包含 `dist/web/assets/`，但保留 `dist/web/index.html` 和静态 logo。

绿色 Release 包在源码基础上额外包含：

- 预构建 `dist/web/assets/`，只保留 `index.html` 当前引用的那一份主 JS / CSS 和 Shiki 语言包。
- `bin/runtime/node.exe` 与 `bin/runtime/NODE-LICENSE`。
- 全部 Windows 批处理脚本。
- 空桩 `app/data/`，不得带任何人的真实会话或积分快照。

从源码重建前端：

```bash
npm install
npm run build
```

构建只写 `dist/web/`，不修改 `upstream/`。前端源码改动必须重新构建后，Release 包才会生效。

## 发布前检查

### 许可与署名

- [ ] 根 `LICENSE` 为 Apache-2.0 全文，版权行为 `Copyright 2026 yushichadao (bdy-context)`。
- [ ] `upstream/LICENSE` 保持原样，含 `Copyright 2025 bowenliang123`。
- [ ] `NOTICE.md` 列出上游归属与适配层改动。
- [ ] 插件信息卡与设置页仍可见原作者署名和上游仓库链接。
- [ ] 文案统一写“dsh-context移植版”，不宣称官方授权或背书。
- [ ] 不使用广告法极限词，不使用未经授权的腾讯 buddy 美术素材。

### 版本与产物

- [ ] `package.json`、`SKILL.md`、界面与文档都是 v0.87.1。
- [ ] `dist/web/index.html` 引用的 JS / CSS 在 Release 包里存在。
- [ ] Release 包不含历次构建遗留的旧 `index-*.js` / `index-*.css`。
- [ ] 上游树哈希与本文一致。
- [ ] `git status --short` 无会话数据、Token、Cookie、tmp 文件、node_modules。

### 隐私与边界

- [ ] 不含任何真实会话正文、积分明细、Cookie、Token 或浏览器数据库。
- [ ] `SECURITY.md` 与 `COMPLIANCE.md` 如实说明两条自动凭证路径和关闭开关。
- [ ] README 明确数据只在本机处理，唯一出站请求是余额只读查询。
- [ ] 计划任务注册失败时会打印原因，不谎称已开启。

### 文档一致性

- [ ] 没有“四个 tab”“轨迹页”“上游 UI 完全未改”“固定 256px 列表”等过期表述。
- [ ] 文档明确只适配 Windows + WorkBuddy / CodeBuddy。
- [ ] 文档明确首次运行必须采集本机数据。
- [ ] 所有相对链接可解析。

## 推送步骤

```bash
git status --short
git add -A
git commit -m "docs: prepare repository for GitHub release"
git remote -v                 # 应看到 origin / yushichadao/bdy-context.git
git push -u origin main
```

打 Release 时把绿色目录压成 zip 上传，发布说明写清：

- 本项目 Apache-2.0，上游 dsh-context v0.87.1 Apache-2.0，作者 bowenliang123。
- 数据只在本机处理，唯一出站请求是积分余额查询。
- 自动凭证读取可用 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 关闭。
- 首次打开会采集本机会话，发布包不带任何人的快照。

## 后续维护

上游升级时先按 [UPSTREAM.md](./UPSTREAM.md) 校验构建期 transform 的匹配，再逐页比对产物。收到安全或隐私报告时按 `SECURITY.md` 的流程处理，并先对照 `COMPLIANCE.md` 的功能红线。
