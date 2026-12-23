# クイック スタート
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## ダウンロード

ポータブル パッケージはインストール不要で、対象マシンに Node、Python、npm、node_modules を別途インストールする必要はありません。Node 22 と軽量 Python 3.14 を内蔵し、システムの PATH を読まず、レジストリにも書き込みません。

https://github.com/yushichadao/bdy-context/releases/latest から `bdy-context-v0.99.0.zip` をダウンロードして、任意のディレクトリに解凍してください。パッケージ内の `app/data/` には空のスタブしかなく、誰かのセッション本文は含まれていません。

## ダッシュボードを開く

2 つの方法があります。

1. ディレクトリを WorkBuddy / WorkBuddy Code の skills ディレクトリに置き、「コンテキストダッシュボードを開いて」と伝えます。AI は `SKILL.md` に従って実行します。
2. Windows では `打开看板.bat` をダブルクリックします。

同等のコマンドです。`SKILL_DIR` はスキルのルート ディレクトリです。

```bash
"$SKILL_DIR/bin/runtime/node.exe" "$SKILL_DIR/bin/cli.mjs" open --days 365 --limit 600
# 上下文看板已就绪：http://127.0.0.1:4178/
```

`open` は本機のスナップショットがなければ先に収集を行い、その後バックグラウンドでサービスを起動してブラウザーを開きます。スナップショットがあればそれを再利用し、サービスの稼働中は transcript の変化に応じて差分更新します。ポートが使用中の場合は自動的に空きポートに切り替わります。

## 停止と常駐稼働

- `stop`：現在のサービスのみを停止し、タスク スケジューラーの登録は残します。
- `keepalive off`：Windows のタスク スケジューラー登録を削除してサービスを停止します。
- 常駐稼働は現在のユーザー権限に依存します。会社のポリシーで `schtasks.exe` や `wscript.exe` が無効化されている、タスク スケジューラー サービスが停止している、ユーザーがログインしていないといった場合には機能しません。

完全なコマンドとトラブルシューティングはリポジトリの `docs/OPERATIONS.md` を参照してください。

[Wiki ホーム](Home) に戻る。
