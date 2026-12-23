# よくある質問
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## dsh-context の公式版ですか？

いいえ。dsh-context プロジェクトの移植版で、yushichadao が保守しています。バージョン番号はアップストリームのリリースに同期しますが、アップストリームの承認を示すものではありません。アップストリームの著作権は bowenliang123 にあり、ライセンスは Apache-2.0 です。

## どの OS をサポートしていますか？

Windows デスクトップ上の WorkBuddy / WorkBuddy Code のみです。macOS、Linux、純粋なブラウザー導入はサポートしません。

## データはアップロードされますか？

いいえ。セッション、ファイル、コマンド、資格情報は本機でのみ処理されます。外部へのリクエストは残高照会だけです。セッション本文、Token、Cookie、本機パスが外部サーバーへアップロードされることはありません。

## 一部のセッション ディレクトリがスキャンされないのはなぜですか？

スキャン対象のディレクトリはプログラムが製品の構成とセッション データベースから解析し、推測やディスク全体の検索は行いません。スキルをインストールする前に別の場所へ移され、製品に痕跡が残っていない旧ディレクトリは自動的に復元できません。`session-roots.txt` に明示的に追加する必要があります。このファイルには本機パスが含まれるため、.gitignore で除外されています。

## クレジットが利用不可と表示されるのはなぜですか？

資格情報が読み取れない、インターフェースが拒否した、別アカウントのスナップショットが拒否された、ネットワークに到達できないといった理由が考えられます。ダッシュボードは数字を捏造しません。実際の理由は失敗理由に表示され、「未ログイン」と一括りにはされません。

## 更新方法は？

https://github.com/yushichadao/bdy-context/releases/latest から新しいポータブル パッケージをダウンロードして解凍し、入れ替えてください。リポジトリ内の `bin/lib/update-check.mjs` が本リポジトリの releases/latest を確認し、プラグイン情報カードに更新バッジを表示します。

## アップストリームの機能が一部ないのはなぜですか？

システム プロンプトの前後の接頭辞・接尾辞、サーバー側の差分処理、右サイドバーの Context パネルなど、DeepSeek Harness に依存する機能は移植していません。完全な境界はリポジトリの `docs/EDGE-CASES.md` を参照してください。

[Wiki ホーム](Home) に戻る。
