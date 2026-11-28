---
description: 打开由 yushichadao 维护的 dsh-context 项目移植版“上下文”可视化看板（绿色免安装，内置 Node）
---

启动“上下文”看板。用户参数：$ARGUMENTS

按以下步骤执行：

1. 调用 `bdy-context` 技能。技能根目录记为 `$CODEBUDDY_SKILL_DIR`（本技能所在目录的绝对路径）。

2. 一条命令完成采集、后台启动和打开浏览器，用技能自带的 Node 运行时，不依赖外部环境：

   ```bash
   "$CODEBUDDY_SKILL_DIR/bin/runtime/node.exe" "$CODEBUDDY_SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
   ```

用户说会话不在默认位置时，先说明程序已自动跟随产品目录；只有产品配置之外、或装技能前已改走且不留痕的目录，才让用户写 `session-roots.txt` 或明确给出 `--roots`。不要让 AI 猜目录、不要全盘搜索。输出文件走 transcript 里的绝对路径，不需要配置输出目录。

   本项目只适配 Windows，始终用技能自带的 `bin/runtime/node.exe`，不要换成系统 `node`。命令会自动采集本机最新数据、启动后台本地服务、打开系统默认浏览器，然后立即返回 `http://127.0.0.1:<端口>/`。端口被占用时自动换空闲端口，已有服务会复用。若 `$CODEBUDDY_SKILL_DIR` 未替换，改用本技能所在目录的绝对路径。不要在会话里单独跑 `collect`，也不要自行拼命令或改动插件信息。

3. 想在 IDE 内置预览里看时，改用前台服务并把地址展示给用户：

   ```bash
   "$CODEBUDDY_SKILL_DIR/bin/runtime/node.exe" "$CODEBUDDY_SKILL_DIR/bin/cli.mjs" serve --port 4178 --days 365 --limit 600
   ```

4. 报告看板地址、扫描到的会话数与请求数，不要只回文字报告。用户要停服务时用 `stop` 子命令。
