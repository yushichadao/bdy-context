# アップストリーム プロジェクト：dsh-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文が扱うのはアップストリームだけです：それは誰で、どの形式で本リポジトリに置かれ、配布時にどんな署名義務を負い、アップグレード時に何を再確認するか。現在の実装との差異は [DIFFERENCES_ja.md](./DIFFERENCES_ja.md)、リリース前チェックとツリー ハッシュの権威ある値は [PUBLISHING_ja.md](./PUBLISHING_ja.md)、署名と変更の一覧は [NOTICE_ja.md](../NOTICE_ja.md) を参照してください。


## 身分

| 項目 | 内容 |
| --- | --- |
| 名称 | dsh-context、DeepSeek Harness コンテキスト洞察プラグイン |
| バージョンの口径 | 本プロジェクトは dsh-context プロジェクトを移植したもので、バージョン番号はアップストリーム リリースに同期する。現在値は `package.json` を参照 |
| 作者 | bowenliang123 |
| アップストリーム リポジトリ | https://github.com/bowenliang123/dsh-context |
| ライセンス | Apache License 2.0 |
| 著作権表示 | Copyright 2025 bowenliang123 |
| ライセンス原文 | `upstream/LICENSE`、そのまま保持 |

## 源プロジェクトの概要

dsh-context は DeepSeek Harness クライアント内部で動作し、宿主が提供するセッション、テーマ、言語、設定ダイアログの上にプラグインとしてマウントされます。インターフェースには、コンテキスト統計、Token ドーナツ チャート、現在のコンテキスト積み上げバー、コンテキスト トレンド、コンテキスト ブラウザー、イベント、ファイル活動、コマンド実行、編隊、洞察などのカードが含まれます。データは DSH 宿主が公開するセッション投影から取得し、`promptPrefix` / `promptSuffix` で host systemPrompt に注入できます。

これがまさに bdy-context が再利用しているインターフェース レイヤーです。アップストリームのカード、クラス名、大部分の中国語文言が保持され、差し替えられているのは宿主、データ ソース、費用の意味です。

アップストリーム README の宣伝方法は 3 つの問いを軸にし、カードの表で各入口がどの問いに答えるかを説明し、末尾にスターを促す案内を付けています。本プロジェクトはこの構造と問いかけの表現だけを参考にし、公式のおすすめ、ランキング、ダウンロード数、サードパーティの推薦をそのままコピーしません。

## 本リポジトリでの形式

- `upstream/` は dsh-context プロジェクトのソース スナップショットで構成され、タイムライン操作ファイルは今後の制御された更新によるものです。この制御対象ファイルを除き、ディスク上のまま保持し、直接編集しません。`client/`、`locale/`、`shared/`、`icon.svg`、`LICENSE` を含みます。
- ソース ファイル数は 217 個で、いかなる単一のアップストリーム tag ともバイト単位で一致しません。ツリー ハッシュの権威ある値と検証コマンドは [PUBLISHING_ja.md](./PUBLISHING_ja.md) を参照してください。
- アップストリームの私有パッケージ境界は、`vite.config.mjs` の alias が `shims/` 配下の最小替身を指すことで実現しています。その他のインターフェースと文言の差異はビルド時 transform によって `dist/web` に注入され、`upstream/` には書き戻しません。
- プラグイン情報カード、設定ページの hero、[NOTICE_ja.md](../NOTICE_ja.md) には原作者の署名、アップストリーム リポジトリのリンク、ライセンスの説明が保持されています。frontmatter の表示フィールドは通常の変更に伴って調整しません。

上流の身元、Apache-2.0 署名、`upstream/` をバイト単位で保持する原則は変わりません。12.5 では新たな上流ファイルを制御同期していません。変更はすべてローカル層です：`bin/lib/transcript.mjs` のクレジットと最後のメッセージ、`bin/lib/update-check.mjs` の 2 ソース、`bin/lib/autostart.mjs` の VBS エンコーディング、`bin/lib/browser-cookie.mjs` のウィンドウ非表示、`bin/lib/live-credits.py` のプロセス名、`upstream/client/styles/stats.css` の疑問符 1px、`bin/cli.mjs` の強制再構築。`upstream/` 内で変更されたのは `stats.css` の UI 微調整のみで、新しい上流バージョンは導入していません。ツリー ハッシュと検証は [PUBLISHING.md](./PUBLISHING_ja.md) を参照。 12.23 にバージョン番号をアップストリーム v0.99.0 へ同期しましたが、`upstream/` へ新しい上流ファイルを制御同期したわけではありません。変更はすべてローカル層です：対外名を WorkBuddy Code に統一（ディレクトリ・プロセス名・環境変数・ログパスなどの固定技術キーは互換性を維持）、`bin/collect.mjs` の `writeAtomic` 一時ファイル名へ連番を追加して詳細書き込み先を重複排除し、並列書き込みによるスナップショット中断を解消しました。


## ライセンスと署名義務

Apache License 2.0 は修正と再配布を認めていますが、派生作品にはいくつかの厳しい要件があります：

| 条項 | 要求 | 本リポジトリの対応 |
| --- | --- | --- |
| 4(a) | 作品と共にライセンスの写しを配布 | ルートの `LICENSE` と `upstream/LICENSE` |
| 4(b) | 変更したファイルに目立つ変更説明を付ける | [NOTICE_ja.md](../NOTICE_ja.md) が適応レイヤーの変更を 1 項ずつ列挙 |
| 4(c) | ソース内の著作権、特許、商標、帰属表示を保持 | `upstream/` をそのまま保持 |
| 4(d) | アップストリームに NOTICE があれば、派生作品も帰属通知を保持 | [NOTICE_ja.md](../NOTICE_ja.md) がアップストリーム署名とプロジェクト URL を転述・保持 |
| 6 | ライセンスを利用してアップストリームの推薦を示すことを禁ず | 「dsh-context プロジェクト移植版」と統一して表現 |
| 7 / 8 | 「as is」で提供し、無保証、責任を制限 | 2 つのライセンス全文に含まれている |

追加の保持項目：アップストリームのクジラ娘のイメージは Apache-2.0 のアップストリーム作品と共に保持され、本プロジェクト独自の商標やオリジナル イメージとして主張しません。この決定は [COMPLIANCE_ja.md](../COMPLIANCE_ja.md) に記録されています。

## アップストリームのアップグレード

ビルド時 transform はアップストリーム ソースへの文字列または正規表現による照合に依存します。アップグレード後に構造が変わると、ある書き換えがヒットしなくなる場合があります。例えば文言が変わらない、統計の口径が戻る、ページ分割器が消える、といった具合です。`vite.config.mjs` は各 transform のヒット数を集計し、ビルド終了時に必須リストと照合して、ヒット 0 なら即座にエラーとします。ビルド出力の末尾に完全な統計が表示されるので、アップグレード時はまずこの表を見てください。

アップグレード前の推奨手順：

1. まず現在の `upstream/` ツリー ハッシュをバックアップします。
2. `npm run build` を 1 回実行し、ヒット統計に 0 がないこと、ビルドが `[transform-audit]` エラーを出していないことを確認します。新しい書き換えは必須リストにも追加してください。
3. ビルド後、Context、Fleet、洞察、設定ページと 5 か所のページ分割器をページごとに比較し、ページ分割器が下部に密着し、リストが内部スクロールしていることを確認します。
4. セッション ルート ディレクトリの 5 種類の情報源と履歴ルート ディレクトリの記憶がアップグレードで戻っていないことを確認します。
5. [NOTICE_ja.md](../NOTICE_ja.md)、[DIFFERENCES_ja.md](./DIFFERENCES_ja.md)、ハッシュ記録を更新してから、ポータブル パッケージを公開します。

宿主に適応させるために `upstream/` ソースを直接編集しないでください。すべての変更は宿主レイヤー、shims、ビルド時 transform に置きます。
