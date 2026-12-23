# コンテキストダッシュボード（bdy-context）

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

Copyright 2026 yushichadao

本ファイルは Apache-2.0 が要求する署名と変更の説明です：アップストリームの帰属、本適応版が行った変更、パッケージと共に配布されるサードパーティ ランタイムとそのライセンス。プロジェクトの位置づけは README_ja.md、完全な境界は COMPLIANCE_ja.md、リリース前チェックは docs/PUBLISHING_ja.md を参照してください。

本製品には bowenliang123 が開発した dsh-context プロジェクトのソースコードおよびその派生物が含まれます
(https://github.com/bowenliang123/dsh-context)。Apache License 2.0 を採用しています。
アップストリームのライセンス全文は upstream/LICENSE にそのまま保持されています。

アップストリームのクライアント ソースコード、共有型、言語辞書、CSS は upstream/ 配下にディスク上のまま保持されています。
インターフェースの差異はビルド時 transform、宿主シェル、データ ソース適応レイヤーによるもので、アップストリーム ファイルの直接編集ではありません。upstream/ には現在 217 個のソース ファイル（制御された更新によるタイムライン操作ファイルを含む）があり、ツリー ハッシュと検証方法は
docs/PUBLISHING_ja.md を参照してください。

コンテキストダッシュボードは dsh-context プロジェクトの移植版で、yushichadao が保守し、Windows 上の
WorkBuddy / WorkBuddy Code のローカル コンテキスト可視化に使用されます。移植対象は dsh-context プロジェクト自体であり、
特定のアップストリーム バージョンの完全なスナップショットではありません。対外製品名は「コンテキストダッシュボード」で、
インターフェースには 8 言語で対応する翻訳が表示されます。バージョン番号はアップストリーム dsh-context のリリースに同期し、
現在値は `package.json` を参照してください。「bdy-context」はコードネームであり、どの言語でも英語を保持し、
内部スキル名、ディレクトリ名、コマンド名として使用されます。

本適応版の変更：

- 私有 UI とワークスペースのパスは、ビルド時に shims/ 配下の最小の替身で置き換えられます。upstream/ 内の
  import 文とソース ファイルは変更されません。
- bin/collect.mjs が WorkBuddy / WorkBuddy Code の JSONL セッションをアップストリームの Timeline データ形式に
  マッピングします。セッション名、子 Agent の帰属、実際の cwd、コマンドとファイルの通し番号、クレジット消費は
  このレイヤーで適応されます。セッション ルート ディレクトリは bin/lib/transcript.mjs が一元的に検出し、
  製品が保存したディレクトリをたどり、本機の .bdy-roots.json で過去の位置を記憶します。
- app/main.jsx と app/shell.css が独立した宿主シェルを提供し、アップストリームの ContextView、
  FleetView、OverviewPanel をマウントします。軌跡ページは削除済みです。ページ分割、固定ビューポート、
  カードの整列、システムのファイルを開く動作、設定ページのレイアウトの差異は宿主レイヤーで補っています。
- app/api-shim.js がページ内でアップストリームの HTTP ルートに応答し、bin/cli.mjs が live、
  collect、ping、media、detail、open などのローカル ルートを提供します。空の結果は実際の状態を保持し、
  データを捏造しません。
- app/host-vars.css に設計変数が内蔵され、単独実行に DeepSeek Harness は不要です。
- adapters/ が WorkBuddy / WorkBuddy Code 用のネイティブ スキルとコマンドを提供します。
- bin/ が収集器、CLI、監視、Windows タスク スケジューラによる常駐を提供します。タスクは
  bin/lib/autostart.mjs が登録し、登録に失敗した場合は理由を出力します。手動で開くことには影響しません。
- vite.config.mjs はビルド時に `package.json` からバージョン番号を読み取り、中国語の製品名を
  「コンテキストダッシュボード + 現在のバージョン」に揃えます。他のインターフェース言語では対応する翻訳を使用し、
  コードネーム bdy-context はすべての言語で英語を保持します。また、時刻表示、タイムゾーン、文言、
  ページ分割器、プラグイン情報カードのプロジェクト リンクを yushichadao/bdy-context に向け、
  8 言語の Token フッターの記載をローカルの意味に合わせて書き換えます。原作者の署名とアップストリームの
  プロジェクト リンクは、プラグイン設定ページ、本ファイル、upstream/LICENSE に引き続き保持され、
  Apache-2.0 の署名要件を満たしています。

アップストリームのクジラ娘のイメージは Apache-2.0 のアップストリーム作品と共に保持され、本プロジェクト独自の
商標やオリジナル イメージとして主張しません。本プロジェクトは Tencent buddy のイメージを使用しません。

ポータブル パッケージには、本ダッシュボードを本機で実行するためだけに、以下のサードパーティ ランタイムが同梱されています：

- Node.js 22 ランタイム：`bin/runtime/node.exe`。ライセンスは `bin/runtime/NODE-LICENSE`（MIT および各サードパーティ ライセンス）を参照。
- Python 3.14 縮小ランタイム：`bin/runtime/python/`。`live-credits.py` が使用する標準ライブラリと拡張のみを含みます。ライセンスは `bin/runtime/python/LICENSE.txt`（Python Software Foundation License）を参照。
- pywin32：`bin/runtime/python/site-packages/win32/`。デスクトップ アプリのプロセス内のログイン状態を読み取るために使用します。ライセンスは `bin/runtime/python/site-packages/win32/License.txt` を参照。

これらのランタイムは変更されず、ユーザー データを埋め込まず、誰かのセッション、クレジット スナップショット、資格情報をパッケージに含みません。

本適応版も Apache License 2.0 で公開されます。全文は以下を参照：
http://www.apache.org/licenses/LICENSE-2.0
