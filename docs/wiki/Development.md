# 开发与发布
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## 从源码重建

仓库跟踪源码、内置 Node 与 Python 运行时和空桩数据，不跟踪 `dist/web/assets/` 构建产物、`app/data/` 真实快照与本机运行态文件。

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

前端源码改动后必须重新构建，Release 包里的产物才会生效。构建只写 `dist/web/`，不修改 `upstream/`。

## 构建期改写

Vite 构建期 transform 负责把上游界面接到本机实现，包括 API shim、积分文案、Token 页脚口径、更新提示与版本角标。transform 依赖对上游源码的字符串或正则匹配，上游升级后必须逐项校验命中，不能整包覆盖。

## upstream 边界

`upstream/` 是 dsh-context 源码快照，原样保留，不直接编辑。树哈希的权威值和核验命令只在仓库 `docs/PUBLISHING.md` 维护。移植对象是项目本身，不是某个具体上游版本的完整快照。

## 发布流程

1. 确认版本随上游同步，当前为 0.90.1。
2. 重新构建并核对主 bundle 与三处安装目录一致。
3. 生成不含 `.git`、`node_modules`、真实会话数据的绿色包。
4. 创建或覆盖同名 GitHub Release 附件，并更新 SHA256。
5. 官网从 main 分支的 `/docs` 目录构建，修改 `docs/index.html` 后自动更新。

发布边界与检查清单见仓库 `docs/PUBLISHING.md`。

返回 [Wiki 首页](Home)。
