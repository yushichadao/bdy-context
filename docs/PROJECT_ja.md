# プロジェクトの説明

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

本文は bdy-context の位置づけ、身分、中核能力、境界、ライセンスの概要を説明します。動作機序は [OPERATIONS_ja.md](./OPERATIONS_ja.md)、原版との差異は [DIFFERENCES_ja.md](./DIFFERENCES_ja.md)、アップストリーム情報は [UPSTREAM_ja.md](./UPSTREAM_ja.md)、コンプライアンスの境界は [COMPLIANCE_ja.md](../COMPLIANCE_ja.md) を参照してください。


## 身分

| 項目 | 内容 |
| --- | --- |
| 対外製品名 | コンテキストダッシュボード。インターフェースには 8 言語で対応する翻訳が表示される |
| コードネーム | bdy-context。どの言語でも英語を保持し、スキル名、ディレクトリ名、コマンド名として使用される |
| バージョン | `package.json` を参照。アップストリーム dsh-context のリリースに同期する |
| メンテナー | yushichadao |
| リポジトリ | https://github.com/yushichadao/bdy-context |
| ライセンス | Apache License 2.0、Copyright 2026 yushichadao |
| アップストリーム | bowenliang123 の dsh-context プロジェクト、Apache-2.0 |
| サポート範囲 | Windows デスクトップ上の WorkBuddy / WorkBuddy Code |

本プロジェクトは単独で動作するローカル コンテキストダッシュボードで、WorkBuddy / WorkBuddy Code が本機で生成したセッション ファイルを直接読み取ります。ポータブル パッケージには必要な実行コンポーネントが内蔵され、解凍後すぐに開け、開発環境を別途インストールする必要はありません。

インターフェースは dsh-context オープンソース プロジェクトに由来し、出所と署名は [UPSTREAM_ja.md](./UPSTREAM_ja.md) を参照してください。

## 中核能力

コンテキスト洞察：統計、Token ドーナツ チャート、現在のコンテキスト積み上げバー、トレンド、ブラウザー、イベント、ファイル活動、コマンド実行、編隊と洞察。

データ適応：既定で直近 365 日間、最大 600 件のセッションを収集します。子 Agent のリクエストは親セッションに統合され、編隊ビューに完全なメッセージが保持されます。スキャン ルート ディレクトリは製品設定とセッション データベースをたどり、AI にディレクトリを推測させず、ディスク全体を検索しません。

クレジットの口径：履歴消費はリクエスト単位で本機データベースの記録に帰属され、残高は公式の読み取り専用インターフェースを呼び出して本機の消費と同一人物チェックを行います。マシン ID ではなくアカウント紐付けで判定し、取得できない場合は「利用不可」と表示して数字を捏造しません。

本機性：セッション、ファイル、コマンド、資格情報は本機でのみ処理され、外部に出ません。唯一の外向きリクエストは残高照会です。

ポータブルでインストール不要：Release パッケージには Node 22 と縮小 Python 3.14 ランタイム、収集器、クレジット アシスタント、ビルド済みダッシュボードが内蔵されています。ソース リポジトリは npm でフロントエンドを再構築できます。

運用：`open` で収集・サービス起動・ブラウザー起動を一括実行、`stop` でサービス停止、`keepalive` で Windows タスク スケジューラによる常駐を管理します。コマンドとトラブルシューティングは [OPERATIONS_ja.md](./OPERATIONS_ja.md) を参照してください。

ここで述べる位置づけ、能力の境界、ライセンス署名は変わりません。12.5 の変更は既存能力内の実装修正だけです：WorkBuddy Code クレジットは全 `rawUsage.credit` を合計し無料枠の `original_credit` を 0 として記録、`session_usage.credit_json` を直接読む WorkBuddy と基準が対称です。更新チェックに自前ソースを追加し、5 つの `.bat` は管理者権限を要求、保活スクリプトは UTF-16LE になりました。バージョンは 0.99.0、スキル パッケージは 0.99.0 のままです。[DIFFERENCES.md](./DIFFERENCES_ja.md) と [EDGE-CASES.md](./EDGE-CASES_ja.md) を参照。


## 使用上の境界

ダッシュボードは Windows デスクトップ上の WorkBuddy / WorkBuddy Code に適用されます。初回起動時は本機セッションの読み取りが必要です。残高照会は既定で無効で、有効にした後にのみ公式の読み取り専用インターフェースにアクセスします。タスク スケジューラによる常駐は現在のユーザー権限に依存し、登録に失敗した場合はインターフェースが通知します。

その他のエッジケースと成因は [EDGE-CASES_ja.md](./EDGE-CASES_ja.md) を参照してください。

## ディレクトリ

| パス | 役割 |
| --- | --- |
| `upstream/` | dsh-context プロジェクトのソース スナップショット。そのまま保持し、直接編集しない。ツリー ハッシュは [PUBLISHING_ja.md](./PUBLISHING_ja.md) を参照 |
| `shims/` | アップストリームの私有依存の最小替身とデータ形状のマッピング |
| `app/` | 宿主シェル、データ注入、ページ内 API 応答、設計変数 |
| `adapters/` | WorkBuddy / WorkBuddy Code それぞれのネイティブ スキルとコマンド。`install` はここから SKILL.md とコマンド ファイルをコピーする |
| `commands/` | コマンド テンプレートのソース。`adapters/codebuddy/commands/` の内容とは異なる。実際のインストールは adapters 配下のものを基準とする |
| `bin/` | 収集器、CLI、監視、システムで開く。`bin/runtime/` は内蔵の Node と Python ランタイム |
| `dist/web/` | 静的入口。bundle はビルドで生成され、Release と共に提供される |
| `public/` | 静的ロゴ素材 |
| `docs/` | プロジェクト、差異、境界、運用、アップストリーム、リリースのドキュメント |
| `landing.html` | 独立した宣伝ページ。単一ファイルで自己完結 |
| `*.bat` | Windows での一括起動、停止、常駐、インストール |
| `session-roots.example.txt` | 明示的なセッション ディレクトリ設定の例 |
| `LICENSE` / `NOTICE.md` | 本プロジェクトのライセンス、アップストリームの帰属と変更の説明 |

## ライセンスとサードパーティ コンポーネント

- 本プロジェクト：Apache License 2.0。全文はルートの `LICENSE` を参照。
- アップストリーム dsh-context：Apache License 2.0、Copyright 2025 bowenliang123。全文は `upstream/LICENSE` を参照。署名と変更の説明は [NOTICE_ja.md](../NOTICE_ja.md) を参照。
- Node.js 22 ランタイム：`bin/runtime/node.exe` がリポジトリと Release で提供されます。ライセンスは `bin/runtime/NODE-LICENSE` を参照。
- Python 3.14 縮小ランタイム：`bin/runtime/python/` がリポジトリと Release で提供されます。クレジット アシスタントが使用する標準ライブラリと pywin32 拡張のみを含みます。ライセンスは同ディレクトリの `LICENSE.txt` と `site-packages/win32/License.txt` を参照。
- ビルド時の依存：React、Vite、Tailwind CSS、Shiki などは、フロントエンドを変更して再ビルドするときにのみ必要で、`node_modules` はポータブル パッケージに配布されません。
- アイコン素材：WorkBuddy / WorkBuddy Code / Tencent Cloud の識別表示はローカル表示用素材です。アップストリームのクジラ娘はアップストリーム作品と共に保持され、本プロジェクト独自の商標ではありません。イメージと文言の制約は [COMPLIANCE_ja.md](../COMPLIANCE_ja.md) を参照。
