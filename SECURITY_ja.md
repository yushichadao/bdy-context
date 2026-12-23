# セキュリティとプライバシーについて

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文は利用者に向けて、読み取り範囲、知情が必要なセンシティブな実装、ローカル サービスの境界、セキュリティ強化の方法を説明します。コンプライアンスのレッドラインと改造の制約は [COMPLIANCE_ja.md](./COMPLIANCE_ja.md)、資格情報の優先順位と動作機序は [OPERATIONS_ja.md](./docs/OPERATIONS_ja.md) を参照してください。

## サポート範囲

GitHub Releases で最新版としてマークされたバージョンをサポート対象とし、具体的なバージョン番号は `package.json` または Releases ページを参照してください。それより古い適応版はセキュリティ修正を受け付けません。本プロジェクトは Windows デスクトップ上の WorkBuddy / WorkBuddy Code のみに対応します。

## 読み取り範囲

bdy-context はローカル ダッシュボードであり、解析と表示はすべて本機で行われます。読み取るデータは 3 種類だけです：

1. WorkBuddy / WorkBuddy Code が本機で生成した JSONL セッション ファイル。読み取り専用で、原文を変更しません。スキャン ルート ディレクトリはプログラムが製品設定とセッション データベースから解析し、ディレクトリを推測したりディスク全体を検索したりしません。本機の履歴ルート ディレクトリは `.bdy-roots.json` に、本機の明示的な設定は `session-roots.txt` に記録され、いずれも私人のパスを含む可能性があるため `.gitignore` で除外されています。
2. `~/.workbuddy/workbuddy.db` の `session_usage` テーブルのクレジット消費。読み取り専用で開きます。
3. workbuddy.cn 公式クレジット インターフェースから、現在ログインしているアカウント本人の残高を読み取り専用で照会します。

セッション本文、ファイル パス、コマンド記録、Cookie、Token は外部サーバーにアップロードされず、プロジェクト外の場所に書き込まれることもありません。唯一の外向きリクエストは上記 3 番目です。インターフェースのアドレスは `WORKBUDDY_ENDPOINT` で上書きできます。

## 知情が必要なセンシティブな実装

残高照会にはログイン状態が必要です。本プロジェクトは 2 つの自動経路を提供します。これらはユーザー本人、本機、ログイン済みアカウントのデータを読み取りますが、通常の資格情報入力画面をバイパスします：

- デスクトップ アプリ経路：Windows では同梱の `bin/runtime/python/python.exe` が `bin/lib/live-credits.py` を実行し、動作中の WorkBuddy プロセスのメモリから現在のアカウントの access token を読み取ります。今回の照会のみに使用し、ディスクに書き込まず、ログにも残さず、外部に出さず、デスクトップ アプリのリフレッシュに伴って更新されます。同梱ランタイムが欠落している場合にのみ `bin/lib/live-credits.exe` にフォールバックし、この経路ではアカウント識別子は提供されません。
- ブラウザー ログイン状態経路：`bin/lib/browser-cookie.mjs` は本機ブラウザー内の workbuddy.cn ドメインのログイン Cookie のみを読み取ります。読み取り専用で、書き戻さず、他のサイトには一致しません。

自動経路を有効にしたくない場合は、`WORKBUDDY_NO_AUTO_CREDENTIALS=1` を設定し、手動で提供する `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` に切り替えるか、`WORKBUDDY_CREDITS_JSON` を直接提供してインターフェースをスキップしてください。いずれの経路でもデータを取得できない場合は「残高を利用できません」と表示し、数字を捏造することはありません。

## ローカル サービスと常駐

ローカル サービスはループバック アドレスのみをリッスンし、外部ネットワークには開放しません。システムのファイルを開く入口は、ユーザーがクリックした本機のパスのみを扱い、パスの内容をいかなるサーバーにも送信しません。パスが存在しない場合は明確に失敗します。

常駐には Windows タスク スケジューラの `bdy-context-keepalive` を使用します。これは Task Scheduler サービスによって保持され、ログイン時にトリガーされ、`wscript` を介して隠しモードで監視プロセスを起動します。起動するのは本スキルの監視とサービスのみで、システム サービスをインストールせず、システム コンポーネントに偽装せず、隠蔽された常駐も行いません。`keepalive off` はタスクを削除してサービスを停止します。タスクの登録は現在のユーザー権限に依存し、登録に失敗した場合は CLI が理由を出力します。会社のポリシーで `schtasks.exe` や `wscript.exe` が無効化されている場合、タスク スケジューラ サービスが無効な場合、ユーザーがログインしていない場合などには常駐が失效し、本プロジェクトは任意のコンピューターでの絶対的な常駐を約束しません。

## 強化策

- `WORKBUDDY_NO_AUTO_CREDENTIALS=1` を設定し、資格情報の自動読み取りを無効にします。
- ダッシュボードを使わないときは `node bin/cli.mjs stop` を実行し、常駐監視を完全に停止する場合は `node bin/cli.mjs keepalive off` を実行します。
- ディレクトリを共有する前に `app/data/` 配下に実際のセッション データがないことを確認してください。これらのデータはリポジトリで `.gitignore` により除外されています。
- ソースからビルドする際は `upstream/` のツリー ハッシュが書き換えられていないことを確認し、意図しないコードの混入を防ぎます。権威のある値と検証コマンドは [PUBLISHING_ja.md](./docs/PUBLISHING_ja.md) を参照してください。

## CodeQL アラートの振り分け方針

CodeQL の既定のスキャン範囲には、ポータブル パッケージに同梱の `bin/runtime/python/` が含まれます。これはパッケージと共に配布される CPython ランタイムと標準ライブラリであり、本プロジェクトのアダプター コードでも `upstream/` スナップショット内でもありません。この部分のアラートについては、同梱の標準ライブラリを変更しない方針で統一しています。ローカルでパッチを当てると CPython から分岐し、次回ランタイムのアップグレード時に上書きされます。アップグレードは CPython の公式リリースに従います。

これまでにコンテキスト上の誤検知としてアーカイブされた同梱ランタイムのアラートについて、個別の理由は該当アラートのクローズ説明に記載されています。概要は次のとおりです：

- `http/server.py` の TLS アラート：`ssl.create_default_context()` はすでに安全な既定値であり、ルールが `wrap_socket()` をまたいで渡されたコンテキストを認識できていません。
- `urllib/request.py` の MD5 / SHA-1 / SHA-256 アラート：RFC 7616 HTTP Digest の `algorithm` の値を実装したもので、プロトコル要件であり、パスワード保存用のハッシュではありません。SHA-256 の分岐も同じくルールに命中します。
- `poplib.py` の MD5 アラート：APOP（RFC 1939）プロトコルが MD5 を指定しています。
- `imaplib.py` の平文ログ アラート：`__debug__` 下のプロトコル トレースで、本プロジェクトでは有効にしておらず、アカウント資格情報にも触れません。
- `antigravity.py` の平文出力アラート：CPython のイースター エッグ モジュールで、xkcd の地理ハッシュ座標を出力します。
- `asyncio/windows_utils.py` と `multiprocessing/connection.py` の一時ファイル アラート：`tempfile.mktemp()` は名前付きパイプとローカル ソケット アドレスの生成にのみ使用し、一時ファイルは作成せず、CPython の原コードです。

本プロジェクト自身のコードの 2 件も、同様にコンテキスト上の誤検知としてアーカイブされています：

- `bin/collect.mjs` は SHA-1 でローカルの明細ファイルのキャッシュ検証値を計算します。書き直しが必要かを判断するだけであり、センシティブ データは扱わず、衝突耐性にも依存しません。
- `bin/lib/transcript.mjs` は `JSON.parse` でセッション内のエスケープされたローカル メディア パスをデコードします。外側に try/catch があり、結果は絶対パスと既知のメディア拡張子に限定され、`fs.statSync` で検証されるため、注入の到達点はありません。

今後追加されるアラートも同じ方針に従います：まずファイルが同梱ランタイムまたは `upstream/` スナップショットに属するかを判断します。本プロジェクトのアダプター コード内の真のリスクのみコードを変更し、変更は [NOTICE_ja.md](./NOTICE_ja.md) の適応リストに記録しますが、アップストリームのソースには書き戻しません。

## セキュリティ問題の報告

可能であれば GitHub のプライベート脆弱性報告をご利用ください：https://github.com/yushichadao/bdy-context/security/advisories/new 。報告は既定でメンテナーにのみ表示され、未公開の詳細を含むのに適しています。公開 Issue は非センシティブな問題にのみ使用してください。再現手順、関係するファイル、影響範囲、推奨される修正方法をできるだけご提示ください。公開 Issue に実際の Token、Cookie、セッション本文、本機のパスを貼り付けないでください。

メンテナーは、他人のデータへの不正アクセス、データの外部送信、資格情報の保存やすり付け、隠蔽された常駐、プラットフォーム認証のバイパスに関する報告を優先して処理します。
