# 開発と公開
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## ソースからの再ビルド

リポジトリはソース、内蔵の Node / Python ランタイム、空のスタブ データを追跡します。`dist/web/assets/` のビルド成果物、`app/data/` の実際のスナップショット、本機の実行時ファイルは追跡しません。

```bash
npm install
npm run build
node bin/cli.mjs serve --port 4178
```

フロントエンドのソースを変更した場合は再ビルドが必要で、Release パッケージの成果物に反映されます。ビルドが書き込むのは `dist/web/` だけで、`upstream/` は変更しません。

## ビルド時の書き換え

Vite のビルド時 transform がアップストリームのインターフェースを本機の実装へ接続します。API shim、クレジットの文言、Token フッターの基準、更新通知、バージョン バッジが対象です。transform はアップストリームのソースに対する文字列または正規表現の一致に依存するため、アップストリームをアップグレードしたら、すべての一致箇所を 1 つずつ検証する必要があります。パッケージ全体を上書きしてはいけません。

## upstream の境界

`upstream/` は dsh-context のソース スナップショットで、そのまま保持し、直接編集しません。ツリー ハッシュの権威ある値と検証コマンドはリポジトリの `docs/PUBLISHING.md` でのみ管理しています。移植の対象はプロジェクト自体であり、特定のアップストリーム バージョンの完全なスナップショットではありません。

## 公開の流れ

1. バージョンがアップストリームに同期していることを確認します。現在は 0.88.0 です。
2. 再ビルドし、メインの bundle と 3 つのインストール先ディレクトリが一致することを確認します。
3. `.git`、`node_modules`、実際のセッション データを含まないポータブル パッケージを生成します。
4. 同名の GitHub Release 添付ファイルを作成または上書きし、SHA256 を更新します。
5. 公式サイトは main ブランチの `/docs` ディレクトリからビルドされ、`docs/index.html` の変更が自動的に反映されます。

公開の境界とチェックリストはリポジトリの `docs/PUBLISHING.md` を参照してください。

[Wiki ホーム](Home) に戻る。
