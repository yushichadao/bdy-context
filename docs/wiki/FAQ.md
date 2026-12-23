# 常见问题
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## 这是 dsh-context 官方版本吗？

不是。它是 dsh-context 项目的移植版，由 yushichadao 维护。版本号随上游发布同步，但不表示上游背书。上游版权归 bowenliang123，采用 Apache-2.0。

## 支持哪些系统？

只支持 Windows 桌面上的 WorkBuddy / WorkBuddy Code。不支持 macOS、Linux 或纯浏览器部署。

## 数据会上传吗？

不会。会话、文件、命令、凭据只在本机处理。唯一出站请求是余额查询；会话正文、Token、Cookie、本机路径不会上传到外部服务器。

## 为什么有些会话目录扫不到？

扫描目录由程序从产品配置和会话库解析，不猜目录、不全盘搜索。装技能前就已改走且产品不留痕的旧目录无法自动恢复，需要在 `session-roots.txt` 里显式补充。该文件含本机路径，已被 .gitignore 排除。

## 为什么积分显示不可用？

可能是凭证不可读、接口拒绝、跨账号快照被拒或网络不可达。看板不会编造数字。真实原因在失败原因里，不会笼统写成“未登录”。

## 怎么更新？

到 https://github.com/yushichadao/bdy-context/releases/latest 下载新绿色包解压替换。仓库内 `bin/lib/update-check.mjs` 会检查本仓库 releases/latest，插件信息卡显示更新角标。

## 为什么没有某个上游功能？

系统提示词前后缀、服务端增量、右侧栏 Context 面板等依赖 DeepSeek Harness 的能力没有移植。完整边界见仓库 `docs/EDGE-CASES.md`。

返回 [Wiki 首页](Home)。
