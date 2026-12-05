# コンテキストダッシュボード · bdy-context

[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

[![最新版](https://img.shields.io/github/v/release/yushichadao/bdy-context?label=version)](https://github.com/yushichadao/bdy-context/releases/latest)
[![GitHub stars](https://img.shields.io/github/stars/yushichadao/bdy-context?style=social)](https://github.com/yushichadao/bdy-context)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

[実際の操作デモを見る](https://cub3d-editor.cn/bdy-context/#demo)

Windows デスクトップ上の WorkBuddy / CodeBuddy 向けローカル コンテキストダッシュボードです。これら 2 つのツールが本機で生成した JSONL セッションを読みやすいパネルに変換し、3 つの問いに答えます：Agent が現在何を保持しているか、その内容はどこから来たか、そしてどのように使われているか。

インターフェースは簡体字中国語、英語、日本語、スペイン語、フランス語、ドイツ語、ロシア語、ポルトガル語の 8 言語で利用できます。セッションの解析はすべて本機で行われ、アカウントは不要で、セッション本文が外部サーバーにアップロードされることはありません。


## 2026-12-05 更新

- 2 種類のダウンロード：ポータブル パッケージ `bdy-context-v0.90.1.zip` とスキル パッケージ `bdy-context-skill-bootstrap-v0.90.5.zip` を、リポジトリ ホーム、GitHub Pages、公式サイトのいずれからも取得できます。プロジェクト バージョンは 0.90.1、スキル パッケージは 0.90.5 です。
- クレジット基準：CodeBuddy は各ターンの全モデル呼び出しの `rawUsage.credit` を合計し、無料枠の `original_credit` は公式明細に従い 0 として記録します。2190 万トークンのセッションが 36.20 から 578.15 に修正され、`session_usage.credit_json` を直接読む WorkBuddy と基準が対称です。
- 更新チェックに自前ソースを追加し、不可なら GitHub にフォールバックします。5 つの `.bat` は管理者として実行する必要があり、保活スクリプトは UTF-16LE になったため日本語・中国語パスでも失敗しません。[更新記録](./docs/TIMELINE_ja.md)を参照。

## ダッシュボードの内容

| カード | 答える問い |
| --- | --- |
| コンテキスト統計 / Token 統計 | あるセッションがどれだけのコンテキストを使ったか。システム プロンプト、ツール定義、ユーザー メッセージ、注入された内容、アシスタントの返信、ツール結果がそれぞれどれだけを占めるか。 |
| 現在のコンテキスト | 今この瞬間モデル ウィンドウに何があるか。積み上げバーがウィンドウ全体に対する各項目の占有率を表示します。 |
| コンテキスト タイムライン | 各リクエストでウィンドウがどれだけ増えたか、圧縮・剪定・スキル注入・モデル切り替えがどの段階で起きたか。 |
| コンテキスト ブラウザー | 任意のステップの原文。ツール引数、ツール結果、アシスタントの返信を展開して確認できます。 |
| イベント / ファイル活動 / コマンド実行 | Agent がどのファイルを読み書きし、どのコマンドを実行し、結果がどうだったか。 |
| 編隊と洞察 | 現在の Agent と親・子 Agent の関係。複数のセッションをまとめて見たときコンテキストがどう変化するか。 |

ダッシュボード内で WorkBuddy、CodeBuddy、または両方を合算して表示を切り替えられます。セッションのタイトルとパスは本機の記録から取得され、子 Agent はタイムライン、統計、編隊ビューに完全に保持されます。

現在の上下文は WorkBuddy / CodeBuddy 自身が記録した実用量を優先し、新しい CodeBuddy セッションでは skills のトークンをスキル区分に単独で計上する。

## クイック スタート

ポータブル パッケージは解凍するだけで使え、Node、Python、npm を別途インストールする必要はありません。リリース パッケージには空のスタブ データのみが含まれ、誰かのセッション本文は含まれていません。

[最新のポータブル パッケージをダウンロード](https://github.com/yushichadao/bdy-context/releases/latest)（常に最新バージョンを指します）、または[Releases ページ](https://github.com/yushichadao/bdy-context/releases)で履歴を確認してください。

[スキル パッケージをダウンロード (v0.90.5)](https://github.com/yushichadao/bdy-context/releases/download/v0.90.1/bdy-context-skill-bootstrap-v0.90.5.zip)（スキル マーケットまたはローカルの skills ディレクトリ用。初回実行時にポータブル パッケージをダウンロードして検証します）。

1. AI に開かせる：ディレクトリを WorkBuddy / CodeBuddy の skills ディレクトリに置き、「コンテキストダッシュボードを開いて」と伝えます。
2. 手動で開く：Windows で `打开看板.bat` をダブルクリックします。
   > 権限：5 つの `.bat` はいずれも管理者として実行する必要があります。スクリプトが権限を検出して昇格を要求するので、UAC ダイアログで承認してください。拒否するとインストールと常駐登録に失敗しますが、CLI から手動で開くことはできます。

サービスが起動するとブラウザーにローカル ページが自動で開きます。初回実行時は本機にセッション スナップショットを生成し、以降はそれを再利用します。ポートが使用中のときは自動的に空いているポートに切り替わります。

## セッションとクレジット

既定では直近 365 日間、最大 600 件のセッションを読み込みます。この範囲は起動時に調整できます。ダッシュボードは本機の transcript のみを読み取り、元のセッション ファイルを変更しません。

セッションに記録された prompt / output の値は記録どおりに表示されます。構成項目はローカルの推定で再構成され、2 つの口径は個別に表示されて混同されることはありません。

クレジットは 2 つの部分で構成されます：履歴消費は本機データベースからリクエスト単位で取得し、アカウント残高は公式の読み取り専用インターフェースから取得します。残高を取得できない場合はインターフェースに「利用不可」と表示されます。自動的な資格情報の読み取りを無効にする方法は [SECURITY_ja.md](./SECURITY_ja.md) を参照してください。

セッション内のファイルやディレクトリは本機のプログラムで開けます：ディレクトリはエクスプローラー、テキストやコードはメモ帳、その他のファイルはシステムの既定プログラムで開きます。

## ドキュメント ナビゲーション

| ドキュメント | 内容 |
| --- | --- |
| [PROJECT_ja.md](./docs/PROJECT_ja.md) | プロジェクトの位置づけ、能力、境界、ライセンスの概要 |
| [OPERATIONS_ja.md](./docs/OPERATIONS_ja.md) | 起動、常駐、停止、トラブルシューティング |
| [DIFFERENCES_ja.md](./docs/DIFFERENCES_ja.md) | インターフェースの出所と設計の説明 |
| [EDGE-CASES_ja.md](./docs/EDGE-CASES_ja.md) | エッジケースの説明 |
| [UPSTREAM_ja.md](./docs/UPSTREAM_ja.md) | アップストリーム プロジェクトとライセンス署名 |
| [PUBLISHING_ja.md](./docs/PUBLISHING_ja.md) | リリース前チェックとバージョン情報 |
| [SECURITY_ja.md](./SECURITY_ja.md) / [COMPLIANCE_ja.md](./COMPLIANCE_ja.md) / [CONTRIBUTING_ja.md](./CONTRIBUTING_ja.md) | セキュリティとプライバシー、コンプライアンス、コントリビューション方法 |
| [NOTICE_ja.md](./NOTICE_ja.md) | アップストリーム署名、適応の説明、サードパーティ コンポーネントのライセンス |
| [TIMELINE_ja.md](./docs/TIMELINE_ja.md) | 更新履歴：新しい順に並べた重要な節目 |
| [DEVELOPMENT_ja.md](./docs/DEVELOPMENT_ja.md) | 開発ノート：移植の理由、技術的アプローチ、直面した困難 |

プロジェクトのコードネームは bdy-context で、対外名称は「コンテキストダッシュボード」です。インターフェースは dsh-context オープンソース プロジェクトに由来し、著作権は bowenliang123 にあります。本適応版は yushichadao が保守し、同じく Apache-2.0 ライセンスを採用しています。ライセンス条文は英文原文の [LICENSE](./LICENSE) を基準とし、中国語訳は [LICENSE_zh.md](./LICENSE_zh.md) を参照してください。両者に食い違いがある場合は英文原文を優先します。署名とサードパーティ コンポーネントは [NOTICE_ja.md](./NOTICE_ja.md) を参照してください。

issue と pull request をお送りください：https://github.com/yushichadao/bdy-context
