# クレジットと Token
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Token の 2 つの基準

- 推定：本機で約 4 文字 ≈ 1 token とし、メッセージとテキスト ブロックの固定オーバーヘッドを加えて、transcript からコンテキストの構成を再構築します。
- 実際：WorkBuddy / WorkBuddy Code セッションにすでに保存されているモデルの使用量を直接読み取ります。プロバイダーへのリクエストは行いません。

2 つは分けて表示し、混同しません。フッターの文言にプロバイダー報告の基準は含みません。

## クレジットの 2 つの部分

- 履歴消費：本機の `workbuddy.db` にある `session_usage` テーブルから取得し、リクエスト単位で紐付けます。ログインには依存しません。
- アカウント残高：workbuddy.cn の読み取り専用インターフェースを呼び出し、本機の消費と同一人物かどうかを検証します。マシン ID ではなくアカウントに紐付くため、同じアカウントなら別のマシンでもリアルタイムの値を取得できます。

残高を取得できない場合は「残高を取得できません」と表示し、数字を捏造しません。クレジットは通貨ではなく、他社のモデル価格を使ってここでの数字を説明することはしません。

## 資格情報とスイッチ

残高の照会にはログイン状態が必要です。自動経路はユーザー本人の、本機の、ログイン済みアカウントのデータを読み取ります。Windows では内蔵 Python が実行中の WorkBuddy プロセスのメモリから access token を読み取り、ブラウザー経路では workbuddy.cn ドメインのログイン Cookie のみを読み取ります。どちらもディスクに保存せず、ログにも書き込まず、外部へ送信しません。

自動経路を有効にしたくない場合は `WORKBUDDY_NO_AUTO_CREDENTIALS=1` を設定し、手動で指定した `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` を使うか、`WORKBUDDY_CREDITS_JSON` を直接指定してインターフェース呼び出しをスキップしてください。

資格情報の優先順位、同一人物チェック、トラブルシューティングはリポジトリの `docs/OPERATIONS.md` を参照してください。

[Wiki ホーム](Home) に戻る。
