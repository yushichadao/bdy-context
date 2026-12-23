# GitHub 发布准备

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文是发布前的唯一检查清单，也是 `upstream/` 树哈希的权威出处——其他文档提到该值时都指向这里，避免多处数字不一致。仓库地址 https://github.com/yushichadao/bdy-context ，许可证 Apache-2.0。上游身份与署名义务见 [UPSTREAM.md](./UPSTREAM.md)，合规红线见 [COMPLIANCE.md](../COMPLIANCE.md)。


## 当前状态

| 项目 | 状态 |
| --- | --- |
| Git | 本地仓库已初始化，有连续提交记录；远端为 origin / https://github.com/yushichadao/bdy-context.git |
| 分支 | 本地使用 main，发布时 `git push -u origin main` |
| 版本 | 唯一来源是 `package.json` 的 `version`，界面角标与文档都从它派生，不在正文写死 |
| 支持范围 | Windows + WorkBuddy / WorkBuddy Code，不宣称跨平台 |
| 会话数据 | `app/data/` 只跟踪 `sessions.js` 空运行时壳，无 live-index、credits、details |
| 构建产物 | `dist/web/assets/` 不入库，由 `npm run build` 生成；绿色 Release 必须带上当前 bundle |
| 内置运行时 | `bin/runtime/node.exe` 与 `NODE-LICENSE`，以及 `bin/runtime/python/` 精简 Python 运行时均已随仓库跟踪，也随 Release 提供 |
| 上游快照 | 217 个源文件（含受控更新的时间线交互文件），另有 `LICENSE`；树哈希见下文 |
| 保活 | Windows 计划任务实现，代码已完成；实际注册依赖用户权限，不承诺任意电脑绝对常驻 |

本仓库 `upstream/` 树哈希按“相对路径 + 文件内容”计算：`b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`。该快照由 dsh-context 项目源码构成，时间线交互文件来自后续受控更新（见 EDGE-CASES.md），因此不与任何单一上游 tag 逐字节一致；三处安装目录和绿色包应彼此一致。核验命令：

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

预期输出为 `217 b4c651d49ba4843256549ebb8faba615c19c9eba5c8c44f5e04dee850643b1e2`。

12.5 的项目版本保持 v0.99.0，技能包代号为 0.99.0。Release v0.99.0 现带两个附件：绿色包 `bdy-context-v0.99.0.zip`（SHA-256 `0bb68d74635df3ca1182f640711b74fa2539f3e1c2ec5aeba931b745630292f4`）与技能包 `bdy-context-skill-bootstrap-v0.99.0.zip`（SHA-256 `8bc74fe389de09bdd03df76af38a71999c188b2c3bc35c07ffcda925984abce2`）。两处落地页、八语 README 与 Release 正文都提供这两个下载；安装器内预期哈希已同步为新绿色包。绿色包内 12.5 的实质改动落在 `bin/lib/transcript.mjs`（积分口径、最后消息）、`bin/lib/update-check.mjs`（双更新源）、`bin/lib/autostart.mjs`（VBS 编码）、`bin/lib/browser-cookie.mjs`（隐藏窗口）、`bin/lib/live-credits.py`（进程名）、`upstream/client/styles/stats.css`（问号 1px）与 `bin/cli.mjs`（`--full` 强制重建）。 同日还修复了编队任务的父子映射、负责人与状态，空筛选态假加载、子会话标题提示、上游品牌残留与重复按钮，并让任务卡片按内容收缩。 12.23 随上游同步到 v0.99.0，对外名称统一为 WorkBuddy Code，采集器 writeAtomic 临时文件名加自增序号消除并发 rename 竞态；绿色包与技能包代号均为 0.99.0，两处落地页与安装器哈希同步。


## 仓库与 Release 的边界

公开仓库要小、干净、可重建，但自带免安装所需的运行时：

- 跟踪源码、`upstream/` 快照、`shims/`、`app/`、`bin/`、`adapters/`、`docs/`、`dist/web/index.html` 和静态 logo。
- 跟踪 `bin/runtime/node.exe` 与 `bin/runtime/NODE-LICENSE`，以及 `bin/runtime/python/` 下的精简 Python 运行时（`python.exe`、核心 DLL、标准库闭包、pywin32 扩展、`python314._pth`、许可证），下载源码后即可直接运行，不必另装 Node 或 Python。
- 跟踪五个 Windows 批处理脚本：`打开看板.bat`、`停止看板.bat`、`开启保活.bat`、`关闭保活.bat`、`安装技能.bat`。
- 不跟踪 `node_modules/`。
- 不跟踪 `app/data/live-index.json`、`base-index.json`、`sessions.json`、`credits.json`、`details/` 或 `*.tmp-*`。
- 不跟踪 `.bdy-server.json`、`.bdy-guard.pid`、`.bdy-guard.log`、`.bdy-stopped`、`.bdy-roots.json`、`session-roots.txt`、`bin/keepalive.vbs`。
- 不跟踪 `dist/web/assets/`，但保留 `dist/web/index.html` 和静态 logo。

绿色 Release 包在仓库内容基础上额外包含：

- 预构建 `dist/web/assets/`，只保留 `index.html` 当前引用的那一份主 JS / CSS 和 Shiki 语言包，不遗留历次构建的旧 bundle。
- 空桩 `app/data/`，不得带任何人的真实会话或积分快照。

从源码重建前端：

```bash
npm install
npm run build
```

构建只写 `dist/web/`，不修改 `upstream/`。前端源码改动必须重新构建后，绿色包才会生效。

## 发布前检查

### 许可与署名

- [ ] 根 `LICENSE` 为 Apache-2.0 全文，附录版权行含 `Copyright 2025 bowenliang123 (dsh-context)` 与 `Copyright 2026 yushichadao (bdy-context)` 两行。
- [ ] `upstream/LICENSE` 保持原样，含 `Copyright 2025 bowenliang123`。
- [ ] [NOTICE.md](../NOTICE.md) 列出上游归属与适配层改动。
- [ ] 插件信息卡与设置页仍可见原作者署名和上游仓库链接；frontmatter 里的展示字段未被改动。
- [ ] 文案统一写“dsh-context 项目移植版”，不宣称官方授权或背书。
- [ ] 不使用广告法极限词，不使用未经授权的腾讯 buddy 美术素材。

### 版本与产物

- [ ] 版本号只在 `package.json` 的 `version` 更新，`SKILL.md` frontmatter 与界面角标与之一致；文档正文不写死具体版本，与上游发布版本同步。
- [ ] `dist/web/index.html` 引用的 JS / CSS 在绿色包里存在，主 bundle 动态 import 的 Shiki 语言包也齐全。
- [ ] 绿色包 `dist/web/assets/` 只留当前产物：名单外的旧 `index-*.js` / `index-*.css` 已清理。
- [ ] `npm run build` 的 transform 命中统计全部为非零，必需清单无缺失、构建无报错。
- [ ] `bin/cli.mjs status` 只读返回，索引文件 mtime 不变；未知命令报错退出且不触发采集。
- [ ] `bin/runtime/node.exe` 与 `bin/runtime/python/python.exe` 都在包内，且后者能在清空 PATH、PYTHONHOME、PYTHONPATH 的环境下导入 `win32api`、`ssl` 并执行 `live-credits.py` 输出 UTF-8。
- [ ] 上游树哈希与本文一致。
- [ ] `git status --short` 无会话数据、Token、Cookie、tmp 文件、`node_modules` 或本机目录配置。

### 隐私与边界

- [ ] 不含任何真实会话正文、积分明细、Cookie、Token 或浏览器数据库。
- [ ] [SECURITY.md](../SECURITY.md) 与 [COMPLIANCE.md](../COMPLIANCE.md) 如实说明两条自动凭证路径和关闭开关。
- [ ] README 明确数据只在本机处理，唯一出站请求是余额只读查询。
- [ ] 计划任务注册失败时会打印原因，不谎称已开启，也不承诺任意电脑绝对常驻。

### 文档一致性

- [ ] 旧版入口、旧版列表高度、旧版发布边界和“上游 UI 完全未改”一类说法都已清干净。
- [ ] 文档明确只适配 Windows + WorkBuddy / WorkBuddy Code。
- [ ] 文档明确首次运行必须采集本机数据。
- [ ] 十份文档相对链接全部可解析。

## 推送步骤

```bash
git status --short
git add -A
git commit -m "docs: prepare repository for GitHub release"
git remote -v                 # 应看到 origin / yushichadao/bdy-context.git
git push -u origin main
```

打 Release 时把绿色目录压成 zip 上传，发布说明写清：

- 本项目 Apache-2.0，上游 dsh-context 项目 Apache-2.0，作者 bowenliang123。
- 数据只在本机处理，唯一出站请求是积分余额查询。
- 自动凭证读取可用 `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 关闭。
- 首次打开会采集本机会话，发布包不带任何人的快照。
- 保活依赖 Windows 计划任务注册权限，失败时看板仍可手动打开。

## 后续维护

上游升级时先按 [UPSTREAM.md](./UPSTREAM.md) 校验构建期 transform 的匹配，再逐页比对产物。收到安全或隐私报告时按 [SECURITY.md](../SECURITY.md) 的流程处理，并先对照 [COMPLIANCE.md](../COMPLIANCE.md) 的功能红线。
