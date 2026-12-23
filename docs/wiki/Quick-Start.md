# 快速开始
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## 下载

绿色包免安装，目标机器不需要另装 Node、Python、npm 或 node_modules。内置 Node 22 与精简 Python 3.14，不读系统 PATH、不写注册表。

从 https://github.com/yushichadao/bdy-context/releases/latest 下载 `bdy-context-v0.99.0.zip`，解压到任意目录。包内 `app/data/` 只有空桩，不含任何人的会话正文。

## 打开看板

两种方式：

1. 把目录放到 WorkBuddy / WorkBuddy Code 的 skills 目录，说一句“打开上下文看板”。AI 按 `SKILL.md` 执行。
2. Windows 下双击 `打开看板.bat`。

等价命令，`SKILL_DIR` 是技能根目录：

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` 在缺少本机快照时先采集，再后台启动服务并打开浏览器；已有快照直接复用，服务运行期间按 transcript 变化做增量刷新。端口被占用时自动换空闲端口。

## 停止与保活

- `stop`：只停当前服务，保留计划任务。
- `keepalive off`：删除 Windows 计划任务并停止服务。
- 保活依赖当前用户权限；公司策略禁用 `schtasks.exe` 或 `wscript.exe`、任务计划程序服务被禁、用户未登录时都会失效。

完整命令与排错见仓库 `docs/OPERATIONS.md`。

返回 [Wiki 首页](Home)。
