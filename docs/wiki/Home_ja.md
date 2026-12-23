# コンテキストダッシュボード Wiki
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

コンテキストダッシュボードは Windows デスクトップ上の WorkBuddy / WorkBuddy Code 向けローカル コンテキストダッシュボードで、bowenliang123 の dsh-context プロジェクトから移植されたものです。対外製品名は「コンテキストダッシュボード」で、インターフェースは簡体字中国語、English、日本語、Español、Français、Deutsch、Русский、Português の 8 言語で対応する訳名を表示します。コードネーム bdy-context は技術的な識別子であり、どの言語でも英語のまま、スキル名、ディレクトリ名、コマンド名として使われます。現在のバージョンは v0.99.0 で、バージョン番号はアップストリームの dsh-context のリリースに同期します。本プロジェクトは dsh-context の公式版ではなく、アップストリームの承認を示すものでもありません。

## クイック エントリー

| 入口 | アドレス |
| --- | --- |
| 公式サイト | https://cub3d-editor.cn/bdy-context/ |
| リポジトリ | https://github.com/yushichadao/bdy-context |
| ポータブル パッケージのダウンロード | https://github.com/yushichadao/bdy-context/releases/latest |
| セキュリティとプライバシー | https://github.com/yushichadao/bdy-context/security |

## Wiki ナビゲーション

- [クイック スタート](https://github.com/yushichadao/bdy-context/wiki/Quick-Start)：ダウンロード、インストール、ダッシュボードを開く、停止と常駐稼働。
- [ダッシュボードの機能](https://github.com/yushichadao/bdy-context/wiki/Features)：6 種類のカード、ホストの切り替え、セッションと子 Agent の扱い。
- [クレジットと Token](https://github.com/yushichadao/bdy-context/wiki/Credits-and-Tokens)：ローカル推定と実際の使用量の 2 つの基準、残高の出所と無効化スイッチ。
- [よくある質問](https://github.com/yushichadao/bdy-context/wiki/FAQ)：サポート範囲、データ境界、バージョン番号、更新とトラブルシューティング。
- [セキュリティとプライバシー](https://github.com/yushichadao/bdy-context/wiki/Security-and-Privacy)：読み取り範囲、機密性の高い実装、脆弱性報告の窓口。
- [開発と公開](https://github.com/yushichadao/bdy-context/wiki/Development)：ソースからのビルド、transform の制約、Release とアップストリームの境界。
- [関連リンク](https://github.com/yushichadao/bdy-context/wiki/Links)：公式サイト、リポジトリ、Releases、アップストリーム プロジェクトとライセンス。

## 何をしているのか

2 つのツールが本機で生成した JSONL セッションを読みやすいパネルに変換し、3 つの問いに答えます。Agent が現在何を保持しているか、その内容はどこから来たか、そしてどのように使われているか。解析、集計、表示はすべて本機で行われ、外部へのリクエストは現在のアカウント本人の残高読み取りだけです。
- 12.23 にアップストリーム v0.99.0 へ同期し、対外名を WorkBuddy Code に統一した。`writeAtomic` の一時ファイル名へ連番を追加して並列詳細書き込み時の rename ENOENT 競合を解消。ディレクトリ・プロセス名・環境変数・ログパスなどの固定技術キーは互換性を維持している。

## サポート範囲

Windows デスクトップ上の WorkBuddy / WorkBuddy Code のみに対応します。macOS、Linux、純粋なブラウザー導入はサポートしません。Web 版の導入では本機のシステム プログラムで開く機能も利用できません。
