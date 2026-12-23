# 合规边界与改造红线

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文是本项目的最高优先级约束。任何功能开发、数据访问和第三方插件移植都不得越过这里的红线。不违法既是结果要求，也是过程要求。安全隐私的用户侧说明见 [SECURITY.md](./SECURITY.md)，贡献约定见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 功能红线

插件绝不：

- 访问、窃取、转存他人的账号、密码、Cookie、Token 或凭据。
- 破解、激活、绕过任何软件或平台的授权、付费、加密与风控。
- 未授权访问他人设备、系统、网络或数据。
- 爬取或批量抓取他人隐私数据，做规模化刷量、薅羊毛、批量注册。
- 把本机会话、文件、凭据、隐私数据上传到外部服务器。
- 植入后门、木马、挖矿、遥测或隐蔽驻留，伪装系统组件，诱导无关权限。
- 修改、破坏、删除用户的系统文件或其他软件数据。
- 在未告知用户的情况下读取与本项目无关的浏览器站点数据。

## 当前数据边界

bdy-context 只读取三类数据，全部只读、全部不出本机：

1. 本机会话日志：WorkBuddy / WorkBuddy Code 生成的 JSONL 文件。根目录从产品配置、会话库和本机历史记录解析，不做全盘搜索。
2. 本机历史消耗库：`~/.workbuddy/workbuddy.db` 的 `session_usage` 表，只取积分消耗。
3. 积分余额：workbuddy.cn 官方接口，只查询当前登录账号本人的余额，不做写操作。

积分凭证有两条自动路径，属于需要用户知情的敏感实现：

- 桌面应用路径：随包内置的 `bin/runtime/python/python.exe` 执行 `bin/lib/live-credits.py`，从本机正在运行的 WorkBuddy 进程内存读取当前账号 access token，只用于这一次查询。token 不落盘、不写日志、不外传、不挪作他用。内置运行时缺失时才回退到 `bin/lib/live-credits.exe`，该兜底路径不提供账号标识。
- 浏览器登录态路径：`bin/lib/browser-cookie.mjs` 只读取本机浏览器中 workbuddy.cn 域名的登录 Cookie，只读、不写回、不匹配其他站点。

这两条路径读取的是用户本人、本机、已登录账号的自己数据。它们绕过常规凭证界面，属于敏感实现，因此提供保守开关：

- `WORKBUDDY_NO_AUTO_CREDENTIALS=1` 完全关闭进程内存扫描和浏览器 Cookie 读取。
- `WORKBUDDY_ACCESS_TOKEN` 或 `WORKBUDDY_COOKIE` 手动提供凭证。
- `WORKBUDDY_CREDITS_JSON` 直接提供积分明细，完全跳过接口。
- 取不到数据时显示“余额不可用”，绝不编造数字。

凭证的优先级、同人校验与快照复用规则见 [OPERATIONS.md](./docs/OPERATIONS.md)。

## 改造红线

- 尊重上游 dsh-context 的 Apache-2.0，保留 bowenliang123 署名和许可证原文，不改写 `upstream/` 来规避版权或抹掉署名。
- 不逆向、破解、反编译商业软件，不绕过授权校验。
- 不盗用他人代码。第三方插件移植必须看清 license，强传染性协议要单独评估并隔离。
- 不违反平台服务条款做规模化滥用，不利用漏洞，不规避风控。
- 不在用户不知情时新增联网、上传、常驻或权限提升行为。新增数据访问必须先过功能红线。计划任务保活在 `install` 和 `keepalive on` 时显式注册，注册失败要打印原因。
- 文案按 WorkBuddy / WorkBuddy Code 真实身份表述，不用“最佳”“最强”“第一”“顶级”等极限词。

## 第三方插件移植一票否决

后续移植 DeepSeek Harness 生态插件前先审查。命中任意一条就不移植：

- 破解、激活、绕过付费或授权。
- 盗号、凭据窃取、Cookie 收割并外传。
- 未授权爬虫或批量抓取他人数据。
- 挖矿、后门、远控、隐蔽驻留。
- 规避平台风控、刷量、薅羊毛。
- license 不明，或强传染性协议且无法隔离。
- 需要用户关闭安全软件才能运行。

通过审查的插件还必须满足：数据不出本机、凭证只读本人、开箱即用不增加负担、保留原作者署名与协议。

## 形象与文案

- 保留上游鲸鱼娘形象，不替换。它来自 Apache-2.0 上游项目，随原作者署名和许可原文保留，不作为本项目自有商标或原创形象宣称。这是用户明确决定，目的是减少无意义改造。
- 腾讯 buddy 形象的著作权与商标权归腾讯所有。未经书面授权不得复制、描摹或分发其美术素材。本项目不使用 buddy 形象，只用原版鲸鱼娘和文字标识。
- 插件信息卡、设置页、README 和看板文案一律按 WorkBuddy / WorkBuddy Code 的真实身份表述，不沿用上游失真宣传，不使用广告法极限词。插件 frontmatter 里的 `name`、`display_name`、`description`、`description_zh`、`description_en` 不随普通改动调整。

## 当前结论

bdy-context 本体没有触碰功能红线：不访问他人数据、不破解、不绕过付费、不外传隐私、无后门与遥测。敏感点集中在两条凭证读取路径，边界如上，且已有保守开关可一键关闭。改造过程遵守上述红线，保留上游署名与 Apache-2.0。
