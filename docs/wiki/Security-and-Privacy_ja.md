# セキュリティとプライバシー
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## 読み取り範囲

コンテキストダッシュボードはローカルのダッシュボードで、解析と表示はすべて本機で行われます。読み取るのは次の 3 種類のデータだけです。

1. WorkBuddy / WorkBuddy Code が本機で生成した JSONL セッション ファイル。読み取り専用で、元のファイルは変更しません。
2. `~/.workbuddy/workbuddy.db` の `session_usage` テーブルにあるクレジット消費。読み取り専用で開きます。
3. workbuddy.cn 公式のクレジット インターフェースから、現在ログインしているアカウント本人の残高を読み取り専用で照会します。

セッション本文、ファイル パス、コマンド記録、Cookie、Token は外部サーバーへアップロードされず、プロジェクト外の場所へ書き込まれることもありません。外部へのリクエストは第 3 項だけです。

## 機密性の高い実装

残高照会の自動経路は、本機にログイン済みのアカウントの token または workbuddy.cn ドメインの Cookie を読み取ります。使用するのは今回の照会のみで、ディスクへの保存、ログへの記録、外部への送信は行いません。`WORKBUDDY_NO_AUTO_CREDENTIALS=1` を設定すると自動経路を無効化できます。

ローカル サービスはループバック アドレスのみをリッスンし、外部ネットワークには公開しません。システムのファイルを開く入口は、ユーザーがクリックした本機のパスのみを扱い、その内容をどのサーバーにも送信しません。

## 強化策

- ダッシュボードを使わないときは `node bin/cli.mjs stop` を実行します。
- 常駐する定期実行を完全に停止するには `node bin/cli.mjs keepalive off` を実行します。
- ディレクトリを共有する前に、`app/data/` に実際のセッション データがないことを確認します。
- ソースからビルドするときは `upstream/` のツリー ハッシュが書き換えられていないことを確認します。権威ある値はリポジトリの `docs/PUBLISHING.md` を参照してください。

## セキュリティ問題の報告

可能な限り https://github.com/yushichadao/bdy-context/security/advisories/new から非公開で報告してください。公開 Issue は非機密の問題にのみ使用し、実際の Token、Cookie、セッション本文、本機パスを貼り付けないでください。

[Wiki ホーム](Home) に戻る。
