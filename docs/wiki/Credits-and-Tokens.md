# 积分与 Token
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Token 双口径

- 估算：本地按约 4 字符 ≈ 1 token，加消息与文本块固定开销，从 transcript 重建上下文组成。
- 实际：WorkBuddy / WorkBuddy Code 会话里已落盘的模型用量，看板直接读取，不向供应商请求。

两者分开显示，不混用。页脚文案不包含供应商上报口径。

## 积分两部分

- 历史消耗：来自本机 `workbuddy.db` 的 `session_usage` 表，按请求归属，不依赖登录。
- 账户余额：调用 workbuddy.cn 的只读接口，并与本机消耗做同人校验。按账号绑定而非机器 ID，同一账号换机器也能拿到实时值。

取不到余额时显示“余额不可用”，不编造数字。积分不是货币，不拿别家的模型价格解释这里的数字。

## 凭证与开关

余额查询需要登录态。自动路径读取用户本人、本机、已登录账号的数据：Windows 上由内置 Python 从正在运行的 WorkBuddy 进程内存读取 access token；浏览器路径只读取 workbuddy.cn 域名的登录 Cookie。两者都不落盘、不写日志、不外传。

不希望启用自动路径时设置 `WORKBUDDY_NO_AUTO_CREDENTIALS=1`，改用手动提供的 `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE`，或直接提供 `WORKBUDDY_CREDITS_JSON` 跳过接口。

凭证优先级、同人校验和排错见仓库 `docs/OPERATIONS.md`。

返回 [Wiki 首页](Home)。
